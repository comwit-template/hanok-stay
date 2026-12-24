'use server'

import { peopleProblem, quote, rangeProblem } from '@/lib/booking'
import { bookingCode, bookingSchema, readAnswers } from '@/lib/stay'
import { ActionError, createAction } from '@/lib/utils'
import { bookingRepository, questionRepository, resourceRepository } from '@/server/repository'
import { bookableRange, presentBooking, presentRoom, readNights, readStay, stayAction } from '@/server/stay'
import type { BookingAPI } from '../types'

const HOUR = 60 * 60 * 1000
/** 한 번호로 한 시간에 받을 신청과, 홈페이지 전체가 한 시간에 받을 신청. */
const PER_PHONE = 5
const PER_SITE = 60

const _create: BookingAPI['create'] = (request) =>
  stayAction(async () => {
    const { roomId, start, end, people, agreed: _agreed, answers, total, ...guest } = bookingSchema.parse(request)
    const [stay, resource, questions] = await Promise.all([
      readStay(),
      resourceRepository.findById(roomId),
      questionRepository.findAll(),
    ])
    if (!resource?.active || resource.unit !== 'night') throw new ActionError('지금은 예약을 받지 않는 객실이에요.')

    const { today, until } = bookableRange(stay)
    const nights = (await readNights([roomId], today, until)).get(roomId)!
    const room = presentRoom(resource, [])
    const problem = rangeProblem(room, nights, { start, end }, today) ?? peopleProblem(room, people)
    if (problem) throw new ActionError(problem)
    const read = readAnswers(questions, answers)
    if ('error' in read) throw new ActionError(read.error)
    const price = quote(room, nights, { start, end }, people)
    if (price.total !== total) throw new ActionError('그 사이 가격이 바뀌었어요. 날짜를 다시 확인해 주세요.')

    const since = new Date(Date.now() - HOUR)
    const [samePhone, all] = await Promise.all([
      bookingRepository.countSince(since, guest.phone),
      bookingRepository.countSince(since),
    ])
    if (samePhone >= PER_PHONE || all >= PER_SITE)
      throw new ActionError('지금은 신청을 더 받을 수 없어요. 전화로 문의해 주세요.')

    const id = await bookingRepository.create('night', {
      ...guest,
      code: bookingCode(),
      resourceId: roomId,
      startsAt: start,
      endsAt: end,
      people,
      answers: JSON.stringify(read.answers),
      lines: JSON.stringify(price.lines),
      total,
    })
    if (!id) throw new ActionError('방금 다른 분이 같은 날을 예약했어요. 날짜를 다시 골라 주세요.')
    return presentBooking((await bookingRepository.findById(id))!)
  })

export const create = createAction(_create)
