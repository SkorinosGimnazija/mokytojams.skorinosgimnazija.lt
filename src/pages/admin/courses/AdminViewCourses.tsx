import { DeleteButton } from '@/components/buttons/DeleteButton.tsx'
import { EditButton } from '@/components/buttons/EditButton.tsx'
import { useFetchPageInViewport } from '@/hooks/useFetchPageInViewport.tsx'
import { TableLayout } from '@/layout/TableLayout.tsx'
import { useDeleteCourseMutation, useListTeachersQuery } from '@/services/generatedApi.ts'
import { useListCoursesInfiniteQuery } from '@/services/injectedApi.ts'
import { nothingFoundMessage, recordsCountText, searchMessage } from '@/utils/constants.ts'
import { formatDate } from '@/utils/dateUtils.ts'
import { lithuanianSearchFilter } from '@/utils/optionFilters.ts'
import { Button, NumberFormatter, Select, Table, Text } from '@mantine/core'
import { useField } from '@mantine/form'
import React, { useMemo } from 'react'
import { Link } from 'react-router'

export function AdminViewCourses() {
  const teacher = useField({ initialValue: null as null | string })

  const query = useListCoursesInfiniteQuery({
    items: 20,
    userId: Number(teacher.getValue()) || undefined
  })
  const [deleteRecord] = useDeleteCourseMutation()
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
          <Table.Th w="45%">Pavadinimas</Table.Th>
          <Table.Th w="20%">Mokytojas</Table.Th>
          <Table.Th w="10%">Data</Table.Th>
          <Table.Th w="10%">Trukmė</Table.Th>
          <Table.Th w="15%" ta="right" title={recordsCountText}>#{query.data?.pages[0].totalItems}</Table.Th>
        </Table.Tr>
      </Table.Thead>

      <Table.Tbody>
        {items.map((item, index) => (
          <Table.Tr key={item.id} ref={index === items.length - 5 ? ref : undefined}>
            <Table.Td>
              {item.title}
              <Text size="xs">{item.organizer}</Text>
            </Table.Td>
            <Table.Td>{item.creatorName}</Table.Td>
            <Table.Td>
              <Text size="sm">{formatDate(item.startDate)}</Text>
              <Text size="sm">
                {item.startDate != item.endDate && formatDate(item.endDate)}
              </Text>
            </Table.Td>
            <Table.Td>
              <NumberFormatter
                value={item.durationInMinutes / 60}
                decimalScale={2}
                suffix=" val."
              />
            </Table.Td>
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