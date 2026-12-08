import { SubmitButton } from '@/components/buttons/SubmitButton.tsx'
import { useRequestHandler } from '@/hooks/useRequestHandler.tsx'
import { DrawerLayout } from '@/layout/DrawerLayout.tsx'
import { parseCalendarEvent } from '@/pages/cms/events/parseCalendarEvent.ts'
import { useCreateCalendarEventMutation } from '@/services/generatedApi.ts'
import { currentDateTimeFormated, formatDate, ISO } from '@/utils/dateUtils.ts'
import { errorNotification, validationErrorNotification } from '@/utils/notifications.ts'
import { Checkbox, Group, Stack, Textarea } from '@mantine/core'
import { MaskedDateInput } from '@mantine/dates'
import { isNotEmpty, useForm } from '@mantine/form'
import React from 'react'

export function CreateCalendarEvent() {
  const form = useForm({
    mode: 'uncontrolled',
    initialValues: {
      title: '',
      placeholder: '',
      allDay: false,
      startDate: currentDateTimeFormated(),
      endDate: currentDateTimeFormated(),
    },
    validate: {
      title: isNotEmpty(),
      startDate: isNotEmpty(),
      endDate: isNotEmpty(),
    },
    transformValues: (values) => {
      const start = values.allDay ? formatDate(values.startDate) : ISO(values.startDate)
      const end = values.allDay ? formatDate(values.endDate) : ISO(values.endDate)

      return [{
        title: values.title,
        allDay: values.allDay,
        startDate: start,
        endDate: end,
      }]
    }
  })

  const allDay = form.useWatchValue('allDay')

  const [createRecord] = useCreateCalendarEventMutation()
  const handleRequest = useRequestHandler({ redirect: false })

  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    // if (form.getValues().title) {
    //   return
    // }

    e.preventDefault()

    try {
      const text = e.clipboardData.getData('text/plain')
      const parse = parseCalendarEvent({ text, startDate: form.getValues().startDate })
      form.setValues(parse)
    } catch (e: any) {
      errorNotification({ message: e.toString() })
    }
  }

  return (
    <DrawerLayout>
      <form autoComplete="off" onSubmit={form.onSubmit(async (data) => {
        const response = await handleRequest({ createRecord, data })
        if (response) {
          form.setValues({ title: '', placeholder: data[0].title })
        }
      }, validationErrorNotification)}>
        <Stack>
          <Textarea
            key={form.key('title')}
            {...form.getInputProps('title')}
            label="Pavadinimas"
            placeholder={form.getValues().placeholder}
            maxLength={256}
            minRows={2}
            onPaste={handlePaste}
            autosize
            withAsterisk
          />

          <Group>
            <Checkbox
              label="Visą dieną"
              key={form.key('allDay')}
              {...form.getInputProps('allDay', { type: 'checkbox' })}
            />
          </Group>

          <Group grow align="flex-end">
            <MaskedDateInput
              key={form.key('startDate')}
              {...form.getInputProps('startDate')}
              label="Pradžia"
              dateSeparator="-"
              fieldsOrder={['year', 'month', 'day']}
              withTime={!allDay}
              w="10rem"
              withAsterisk
            />
            <MaskedDateInput
              key={form.key('endDate')}
              {...form.getInputProps('endDate')}
              label="Pabaiga"
              dateSeparator="-"
              fieldsOrder={['year', 'month', 'day']}
              withTime={!allDay}
              w="10rem"
              withAsterisk
            />
          </Group>

          <SubmitButton disabled={form.submitting}/>
        </Stack>
      </form>
    </DrawerLayout>
  )
}