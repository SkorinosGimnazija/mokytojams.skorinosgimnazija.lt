import { DeleteButton } from '@/components/buttons/DeleteButton.tsx'
import { EditButton } from '@/components/buttons/EditButton.tsx'
import { useFetchPageInViewport } from '@/hooks/useFetchPageInViewport.tsx'
import { TableLayout } from '@/layout/TableLayout.tsx'
import { useDeleteAchievementMutation, useListTeachersQuery } from '@/services/generatedApi.ts'
import { useListAchievementsInfiniteQuery } from '@/services/injectedApi.ts'
import { nothingFoundMessage, recordsCountText, searchMessage } from '@/utils/constants.ts'
import { formatDate } from '@/utils/dateUtils.ts'
import { lithuanianSearchFilter } from '@/utils/optionFilters.ts'
import { Button, Select, Table, Text } from '@mantine/core'
import { useField } from '@mantine/form'
import React, { useMemo } from 'react'
import { Link } from 'react-router'

export function AdminViewAchievements() {
  const teacher = useField({ initialValue: null as null | string })

  const query = useListAchievementsInfiniteQuery({
    items: 20,
    userId: Number(teacher.getValue()) || undefined
  })
  const [deleteRecord] = useDeleteAchievementMutation()
  const ref = useFetchPageInViewport(query)
  const items = useMemo(() => query.data?.pages.flatMap(x => x.items) ?? [], [query.data])

  const teachersQuery = useListTeachersQuery(undefined, {
    selectFromResult: ({ data }) => ({
      data: data?.map(x => ({
        value: String(x.id),
        label: x.name,
        normalizedName: x.normalizedName
      })) ?? []
    })
  })

  return (
    <TableLayout
      topBar={
        <>
          <Button variant="light" component={Link} to="stats">Statistika</Button>
          <Select
            {...teacher.getInputProps()}
            placeholder={searchMessage}
            nothingFoundMessage={nothingFoundMessage}
            filter={lithuanianSearchFilter}
            maxDropdownHeight={200}
            searchable
            clearable
            w={'13rem'}
            data={teachersQuery.data}
          />
        </>
      }>
      <Table.Thead>
        <Table.Tr>
          <Table.Th w="30%">Renginys</Table.Th>
          <Table.Th w="25%">Mokiniai</Table.Th>
          <Table.Th w="20%">Mokytojai</Table.Th>
          <Table.Th w="10%">Data</Table.Th>
          <Table.Th w="15%" ta="right" title={recordsCountText}>#{query.data?.pages[0].totalItems}</Table.Th>
        </Table.Tr>
      </Table.Thead>

      <Table.Tbody>
        {items.map((item, index) => (
          <Table.Tr key={item.id} ref={index === items.length - 5 ? ref : undefined}>
            <Table.Td>
              {item.name}
              <Text size="xs">{item.scaleName}</Text>
            </Table.Td>
            <Table.Td>
              {item.students.map(x => {
                return <Text key={x.id} size="sm">{x.name} {x.classroomName} ({x.achievementTypeName})</Text>
              })}
            </Table.Td>
            <Table.Td>
              {item.creatorName}
              {item.additionalTeachers.map(x => {
                return <Text key={x.id} size="sm">{x.name}</Text>
              })}
            </Table.Td>
            <Table.Td>{formatDate(item.date)}</Table.Td>
            <Table.Td ta="right">
              <EditButton to={item.id}/>
              <DeleteButton onClick={() => deleteRecord(item.id)}/>
            </Table.Td>
          </Table.Tr>
        ))}
      </Table.Tbody>
    </TableLayout>
  )
}