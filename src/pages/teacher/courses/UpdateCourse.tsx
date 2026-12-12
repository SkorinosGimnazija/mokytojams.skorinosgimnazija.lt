import { SubmitButton } from '@/components/buttons/SubmitButton.tsx'
import { useParamId } from '@/hooks/useParamId.tsx'
import { useRequestHandler } from '@/hooks/useRequestHandler.tsx'
import { DrawerLayout } from '@/layout/DrawerLayout.tsx'
import { useCreateCourseMutation, useGetCourseQuery, useUpdateCourseMutation } from '@/services/generatedApi.ts'
import { validationErrorNotification } from '@/utils/notifications.ts'
import { Checkbox, Group, Stack, TextInput } from '@mantine/core'
import { MaskedDateInput, TimePicker } from '@mantine/dates'
import { isNotEmpty, useForm } from '@mantine/form'
import dayjs from 'dayjs'
import React, { useEffect, useEffectEvent } from 'react'

export function UpdateCourse() {
  const { id, isEdit } = useParamId()

  const form = useForm({
    mode: 'uncontrolled',
    initialValues: {
      id,
      title: '',
      organizer: '',
      startDate: '',
      endDate: '',
      duration: '00:00',
      certificate: '',
      isUseful: false,
    },
    transformValues: (values) => {
      const { duration, ...other } = values
      const [hours, minutes] = duration.split(':')

      return ({
        ...other,
        durationInMinutes: Number(hours) * 60 + Number(minutes),
      })
    },
    validate: {
      title: isNotEmpty(),
      organizer: isNotEmpty(),
      startDate: isNotEmpty(),
      endDate: isNotEmpty(),
      duration: (v) => (!v || v === '00:00'),
    }
  })

  const query = useGetCourseQuery(id, { skip: !isEdit || form.initialized })
  const [createRecord] = useCreateCourseMutation()
  const [updateRecord] = useUpdateCourseMutation()
  const handleRequest = useRequestHandler()

  const initForm = useEffectEvent((data: NonNullable<typeof query.data>) => {
    form.initialize({
      id: data.id,
      title: data.title,
      organizer: data.organizer,
      startDate: data.startDate,
      endDate: data.endDate,
      duration: `${Math.floor(data.durationInMinutes / 60)}:${data.durationInMinutes % 60}`,
      certificate: data.certificate ?? '',
      isUseful: data.isUseful,
    })
  })

  useEffect(() => {
    if (query.data) {
      initForm(query.data)
    }
  }, [query.data])

  form.watch('startDate', (e) => {
    const start = e.value
    if (!start) return

    const end = form.getValues().endDate
    if (!end) {
      form.setFieldValue('endDate', start)
      return
    }

    if (dayjs(end).isBefore(dayjs(start))) {
      form.setFieldValue('endDate', start)
    }
  })

  form.watch('endDate', (e) => {
    const end = e.value
    if (!end) return

    const start = form.getValues().startDate
    if (!start) {
      form.setFieldValue('startDate', end)
      return
    }

    if (dayjs(end).isBefore(dayjs(start))) {
      form.setFieldValue('startDate', end)
    }
  })

  return (
    <DrawerLayout>
      <form autoComplete="off" onSubmit={form.onSubmit(async (data) => {
        await handleRequest({ createRecord, updateRecord, data })
      }, validationErrorNotification)}>
        <Stack>

          <TextInput
            key={form.key('title')}
            {...form.getInputProps('title')}
            label="Pavadinimas"
            withAsterisk
            maxLength={256}
          />

          <TextInput
            key={form.key('organizer')}
            {...form.getInputProps('organizer')}
            label="Organizatorius"
            withAsterisk
            maxLength={256}
          />

          <TextInput
            key={form.key('certificate')}
            {...form.getInputProps('certificate')}
            label="Pažymėjimo numeris"
            maxLength={128}
          />

          <Group grow>
            <MaskedDateInput
              key={form.key('startDate')}
              {...form.getInputProps('startDate')}
              label="Nuo"
              withAsterisk
              dateSeparator="-"
              fieldsOrder={['year', 'month', 'day']}
            />
            <MaskedDateInput
              key={form.key('endDate')}
              {...form.getInputProps('endDate')}
              label="Iki"
              withAsterisk
              dateSeparator="-"
              fieldsOrder={['year', 'month', 'day']}
            />
            <TimePicker
              key={form.key('duration')}
              {...form.getInputProps('duration')}
              label="Trukmė (val:min)"
              withAsterisk
              type="duration"
              max="10000:00:00"
            />
          </Group>

          <Checkbox
            key={form.key('isUseful')}
            {...form.getInputProps('isUseful', { type: 'checkbox' })}
            label="Mokymai buvo naudingi"
          />

          <SubmitButton disabled={form.submitting || query.isFetching}/>
        </Stack>
      </form>
    </DrawerLayout>
  )
}