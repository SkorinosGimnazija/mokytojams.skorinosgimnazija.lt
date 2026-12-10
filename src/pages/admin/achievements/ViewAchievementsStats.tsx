import { SimpleYearPicker } from '@/components/inputs/SimpleYearPicker.tsx'
import { PageLayout } from '@/layout/PageLayout.tsx'
import { useGetAchievementStatsQuery } from '@/services/generatedApi.ts'
import { getYearEnd, getYearStart } from '@/utils/dateUtils.ts'
import { Group, List, Stat } from '@mantine/core'
import { useForm } from '@mantine/form'
import React from 'react'

export function ViewAchievementsStats() {
  const form = useForm({
    mode: 'controlled',
    initialValues: {
      startDate: getYearStart(),
      endDate: getYearEnd(),
    }
  })

  const query = useGetAchievementStatsQuery({ ...form.getValues() })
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
              label="Renginiai"
              value={query.data.recordsCount}
              animate
              thousandSeparator={' '}
            />
            <Stat
              w={100}
              label="Mokytojai"
              value={query.data.teachersCount}
              animate
              thousandSeparator={' '}
            />
            <Stat
              w={100}
              label="Mokiniai"
              value={query.data.studentsCount}
              animate
              thousandSeparator={' '}
            />
          </Group>
        </>
      }>

      <Group my="xl" gap="5rem" align="flex-start">
        <List>
          {query.data.typeStats.map((x) => (
            <List.Item key={x.id}>
              {x.name}: <b>{x.count}</b>
            </List.Item>
          ))}
        </List>
      </Group>

    </PageLayout>
  )
}