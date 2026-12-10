import { SimpleYearPicker } from '@/components/inputs/SimpleYearPicker.tsx'
import { PageLayout } from '@/layout/PageLayout.tsx'
import { TableLayout } from '@/layout/TableLayout.tsx'
import { useGetCourseStatsQuery } from '@/services/generatedApi.ts'
import { formatDate, getYearEnd, getYearStart } from '@/utils/dateUtils.ts'
import { ActionIcon, Collapse, Group, Stat, Table, Text } from '@mantine/core'
import { useForm } from '@mantine/form'
import { CaretDownIcon } from '@phosphor-icons/react/CaretDown'
import { CaretRightIcon } from '@phosphor-icons/react/CaretRight'
import React, { useState } from 'react'

export function ViewCourseStats() {
  const form = useForm({
    mode: 'controlled',
    initialValues: {
      startDate: getYearStart(),
      endDate: getYearEnd(),
    }
  })

  const query = useGetCourseStatsQuery({ ...form.getValues() })
  const [expandedTeachers, setExpandedTeachers] = useState<Set<number>>(new Set())

  function toggleTeacher(id: number) {
    setExpandedTeachers((current) => {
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
            label="Mokytojai"
            value={query.data?.teachers.length ?? 0}
            animate
            thousandSeparator={' '}
          />
          <Stat
            w={125}
            label="Kursai"
            value={query.data?.recordsCount ?? 0}
            animate
            thousandSeparator={' '}
          />
          <Stat
            w={125}
            label="Valandos"
            value={query.data?.totalDuration ?? 0}
            animate
            thousandSeparator={' '}
          />
        </Group>
      }>
      <Table.Thead>
        <Table.Tr>
          <Table.Th w={50}/>
          <Table.Th w="50%">Mokytojas</Table.Th>
          <Table.Th w="25%">Kursai</Table.Th>
          <Table.Th w="25%">Trukmė</Table.Th>
        </Table.Tr>
      </Table.Thead>
      <Table.Tbody>
        {query.data?.teachers.map((teacher) => {
          const expanded = expandedTeachers.has(teacher.id)
          return (
            <React.Fragment key={teacher.id}>
              <Table.Tr
                style={{ cursor: 'pointer' }}
                onClick={() => toggleTeacher(teacher.id)}
              >
                <Table.Td>
                  {expanded ? <CaretDownIcon size="1.2rem"/> : <CaretRightIcon size="1.2rem"/>}
                </Table.Td>
                <Table.Td>{teacher.name}</Table.Td>
                <Table.Td>{teacher.recordsCount}</Table.Td>
                <Table.Td>{teacher.totalDuration} val.</Table.Td>
              </Table.Tr>
              <Table.Tr
                id={`teacher-courses-${teacher.id}`}
                style={{ border: 0, '--table-hover-color': 'transparent' }}>
                <Table.Td colSpan={4} px={16} py={0}>
                  <Collapse expanded={expanded} keepMounted={false}>
                    <Table highlightOnHover>
                      <Table.Thead>
                        <Table.Tr>
                          <Table.Th w="55%">Pavadinimas</Table.Th>
                          <Table.Th w="25%">Pažymėjimo numeris</Table.Th>
                          <Table.Th w="10%">Data</Table.Th>
                          <Table.Th w="10%">Trukmė</Table.Th>
                        </Table.Tr>
                      </Table.Thead>
                      <Table.Tbody>
                        {teacher.courses.map((course) => (
                          <Table.Tr key={course.id}>
                            <Table.Td>
                              {course.title}
                              <Text size="xs">{course.organizer}</Text>
                            </Table.Td>
                            <Table.Td>
                              {course.certificate}
                            </Table.Td>
                            <Table.Td>
                              <Text size="sm">{formatDate(course.startDate)}</Text>
                              <Text size="sm">
                                {course.startDate != course.endDate && formatDate(course.endDate)}
                              </Text>
                            </Table.Td>
                            <Table.Td>{course.durationInHours} val.</Table.Td>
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