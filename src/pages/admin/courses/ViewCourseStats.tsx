import { SimpleYearPicker } from '@/components/inputs/SimpleYearPicker.tsx'
import { PageLayout } from '@/layout/PageLayout.tsx'
import { useGetCourseStatsQuery } from '@/services/generatedApi.ts'
import { getYearEnd, getYearStart } from '@/utils/dateUtils.ts'
import { Group, List, Stat } from '@mantine/core'
import { useForm } from '@mantine/form'
import React from 'react'

export function ViewCourseStats() {
  const form = useForm({
    mode: 'controlled',
    initialValues: {
      startDate: getYearStart(),
      endDate: getYearEnd(),
    }
  })

  const query = useGetCourseStatsQuery({ ...form.getValues() })
  if (!query.data) {
    return null
  }

  return (
    <PageLayout
      topBar={
        <>
          <SimpleYearPicker form={form}/>
          <Group ml={50}>
            <Stat
              w={100}
              label="Mokytojai"
              value={query.data.teachers.length}
              animate
              thousandSeparator={' '}
            />
            <Stat
              w={100}
              label="Kursai"
              value={query.data.recordsCount}
              animate
              thousandSeparator={' '}
            />
            <Stat
              w={100}
              label="Valandos"
              value={query.data.totalDuration}
              animate
              thousandSeparator={' '}
            />
          </Group>
        </>
      }>
      <Group my="xl" gap="5rem" align="flex-start">
        <List>
          {query.data.teachers.map((x) => (
            <List.Item key={x.id}>
              {x.name}: <b>{x.recordsCount}</b> (<b>{x.totalDuration}</b> val.)
            </List.Item>
          ))}
        </List>
      </Group>
    </PageLayout>
  )
}