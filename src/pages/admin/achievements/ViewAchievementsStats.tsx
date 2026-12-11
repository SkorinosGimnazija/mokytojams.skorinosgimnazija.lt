import { SimpleYearPicker } from '@/components/inputs/SimpleYearPicker.tsx'
import { TableLayout } from '@/layout/TableLayout.tsx'
import { useGetAchievementStatsQuery } from '@/services/generatedApi.ts'
import { formatDate, getYearEnd, getYearStart } from '@/utils/dateUtils.ts'
import { Collapse, Group, Stat, Table, Text } from '@mantine/core'
import { useForm } from '@mantine/form'
import { CaretDownIcon } from '@phosphor-icons/react/CaretDown'
import { CaretRightIcon } from '@phosphor-icons/react/CaretRight'
import React, { useState } from 'react'

export function ViewAchievementsStats() {
  const form = useForm({
    mode: 'controlled',
    initialValues: {
      startDate: getYearStart(),
      endDate: getYearEnd(),
    }
  })

  const query = useGetAchievementStatsQuery({ ...form.getValues() })
  const [expandedTypes, setExpandedTypes] = useState<Set<number>>(new Set())

  function toggleType(id: number) {
    setExpandedTypes((current) => {
      const next = new Set(current)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  return (
    <TableLayout
      topBar={<SimpleYearPicker form={form}/>}
      topBarRight={
        <Group>
          <Stat
            w={125}
            label="Renginiai"
            value={query.data?.recordsCount ?? 0}
            animate
            thousandSeparator={' '}
          />
          <Stat
            w={125}
            label="Mokytojai"
            value={query.data?.teachersCount ?? 0}
            animate
            thousandSeparator={' '}
          />
          <Stat
            w={125}
            label="Mokiniai"
            value={query.data?.studentsCount ?? 0}
            animate
            thousandSeparator={' '}
          />
        </Group>
      }>

      <Table.Thead>
        <Table.Tr>
          <Table.Th w="4%"/>
          <Table.Th w="36%">Laimėjimas</Table.Th>
          <Table.Th w="60%">Mokiniai</Table.Th>
        </Table.Tr>
      </Table.Thead>
      <Table.Tbody>
        {query.data?.typeStats.map((type) => {
          const expanded = expandedTypes.has(type.id)
          return (
            <React.Fragment key={type.id}>
              <Table.Tr
                style={{ cursor: 'pointer', borderBottom: 0 }}
                onClick={() => toggleType(type.id)}
              >
                <Table.Td pr={0}>
                  {expanded ? <CaretDownIcon size="1.2rem"/> : <CaretRightIcon size="1.2rem"/>}
                </Table.Td>
                <Table.Td>{type.name}</Table.Td>
                <Table.Td><b>{type.count}</b></Table.Td>
              </Table.Tr>
              <Table.Tr
                id={`type-achievements-${type.id}`}
                style={{ '--table-hover-color': 'transparent' }}
              >
                <Table.Td p={0}></Table.Td>
                <Table.Td colSpan={2} p={0}>
                  <Collapse expanded={expanded} keepMounted={false}>
                    <Table highlightOnHover>
                      <Table.Thead>
                        <Table.Tr>
                          <Table.Th w="35%">Renginys</Table.Th>
                          <Table.Th w="30%">Mokiniai</Table.Th>
                          <Table.Th w="25%">Mokytojai</Table.Th>
                          <Table.Th w="10%">Data</Table.Th>
                        </Table.Tr>
                      </Table.Thead>
                      <Table.Tbody>
                        {type.achievements.map((achievement) => (
                          <Table.Tr key={achievement.id}>
                            <Table.Td>
                              {achievement.name}
                              <Text size="xs">{achievement.scaleName}</Text>
                            </Table.Td>
                            <Table.Td>
                              {achievement.students.map((student) => (
                                <Text key={student.id} size="sm">
                                  {student.name} {student.classroomName}
                                </Text>
                              ))}
                            </Table.Td>
                            <Table.Td>
                              {achievement.creatorName}
                              {achievement.additionalTeachers.map((teacher) => (
                                <Text key={teacher.id} size="sm">{teacher.name}</Text>
                              ))}
                            </Table.Td>
                            <Table.Td>{formatDate(achievement.date)}</Table.Td>
                          </Table.Tr>
                        ))}
                      </Table.Tbody>
                    </Table>
                  </Collapse>
                </Table.Td>
              </Table.Tr>
            </React.Fragment>
          )
        })}
      </Table.Tbody>
    </TableLayout>
  )
}