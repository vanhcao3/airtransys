import { useEffect, useState } from 'react'
import { SegmentStatus, type AT_Order, type FlightLane, type Segment } from '../types'
import apiClient from '../../../utils/api'
import type { Column } from '../../../components/STable'
import { CBreadcrumbs } from '../../../components/common/CBreadcrumbs'
import { lockerService } from '../../../services'
import moment from 'moment'
import STable from '../../../components/STable'

interface SegmentDetail extends Segment {
  index: number
  order_id: string
  planned_start_time?: number
  planned_finish_time?: number
  actual_start_time?: number
}
const breadcrumbs = [{ title: 'Chuyến bay', current: true }]

const getSegmentStatusText = (segmentStatus: number) => {
  if (!segmentStatus) return ''
  if (segmentStatus === 1) return 'Đang di chuyển'
  return 'Hoàn thành'
}

export const FlightPlanList = () => {
  const [segmentDetailList, setSegmentDetailList] = useState<SegmentDetail[]>([])
  const [lockersById, setLockersById] = useState<Record<string, string>>({})

  const getSegmentDetail = () => {
    setSegmentDetailList([])
    apiClient.get('/at-order/orders').then((res) => {
      const orderList: AT_Order[] = res.data
      orderList.forEach((order: AT_Order) => {
        order.segments
          .filter((segmentInfo) => segmentInfo.segment_status !== SegmentStatus.FINISHED)
          .forEach((segmentInfo, segmentCount) => {
            const segmentDetail: SegmentDetail = {
              ...segmentInfo,
              index: segmentCount + 1,
              order_id: order.id,
              planned_start_time: 0,
              planned_finish_time: 0,
              actual_start_time: 0,
            }

            apiClient
              .get(`/at-flight-corridor/flight_lanes/${segmentInfo.flight_lane_id}`)
              .then((flightLaneRes) => {
                const flightLaneDetail: FlightLane = flightLaneRes.data
                const wayPoints = [...flightLaneDetail.position]
                if (wayPoints.length > 0) {
                  segmentDetail.planned_start_time = order.created_at + wayPoints[0].eta * 1000
                  segmentDetail.planned_finish_time =
                    order.created_at + wayPoints[wayPoints.length - 1].eta * 1000
                }
                apiClient
                  .get(
                    `/at-command/commands/search?filter[order_id]=${order.id}&filter[segment_index]=${segmentDetail.segment_index}&filter[command_status]=2`,
                  )
                  .then((filterResult) => {
                    const commandList = filterResult.data
                    if (
                      commandList.length === 1 &&
                      commandList[0].updated_at !== commandList[0].created_at
                    ) {
                      const ackCommand = commandList[0]
                      segmentDetail.actual_start_time = ackCommand.updated_at
                    }

                    setSegmentDetailList((prev) => [...prev, segmentDetail])
                  })
              })
          })
      })
    })
  }
  console.log('segmentDetailList', segmentDetailList)
  const fetchLockers = async () => {
    try {
      const res = await lockerService.getAll({ page: 1, limit: 1000, status: 1 })
      const hubs = (res?.data ?? []) as any[]
      const map: Record<string, string> = {}
      hubs.forEach((hub: any) => {
        if (hub?.id && hub?.name) map[hub.id] = hub.name
        if (Array.isArray(hub?.lockers)) {
          hub.lockers.forEach((l: any) => {
            if (l?.id && l?.name) map[l.id] = l.name
          })
        }
      })
      setLockersById(map)
    } catch {
      // ignore, fallback to showing IDs
    }
  }

  const columns: Column[] = [
    { id: 'index', label: '#', minWidth: 50 },
    { id: 'drone_id', label: 'Drone', minWidth: 160 },
    { id: 'source', label: 'Xuất phát', minWidth: 80 },
    { id: 'dest', label: 'Hạ cánh', minWidth: 160 },
    { id: 'planned_start_time', label: 'Dự kiến cất cánh', minWidth: 100 },
    { id: 'planned_finish_time', label: 'Dự kiến hạ cánh', minWidth: 100 },
    { id: 'segment_status', label: 'Trạng thái chuyến', minWidth: 100 },
    { id: 'actual_start_time', label: 'Cất cánh thực tế', minWidth: 100 },
  ]

  // useEffect(() => {
  //   if (firstRender) return
  //   setFirstRender(true)
  //   getSegmentDetail()
  // }, [firstRender])

  useEffect(() => {
    getSegmentDetail()

    const interval = setInterval(() => {
      getSegmentDetail()
    }, 5000)

    return () => {
      clearInterval(interval)
      setSegmentDetailList([])
    }
  }, [])

  const renderCell = (item: SegmentDetail, columnId: string) => {
    switch (columnId) {
      case 'index':
        return <span>{(item as any).index ?? 0}</span>
      case 'source':
        return <span>{lockersById[item.source]}</span>
      case 'dest':
        return <span>{lockersById[item.dest]}</span>
      case 'planned_start_time':
        return <span>{moment(item.planned_start_time || 0).format('hh:mm')}</span>

      case 'planned_finish_time':
        return <span>{moment(item.planned_finish_time || 0).format('hh:mm')}</span>

      case 'actual_start_time':
        return (
          <span>
            {item.actual_start_time ? moment(item.actual_start_time || 0).format('hh:mm') : ''}
          </span>
        )
      case 'segment_status':
        return <span>{getSegmentStatusText(item.segment_status)}</span>
      default:
        return <span>{(item as unknown as Record<string, unknown>)[columnId] as string}</span>
    }
  }

  useEffect(() => {
    fetchLockers()
  }, [])

  return (
    <>
      <CBreadcrumbs lists={breadcrumbs} />
      <STable<SegmentDetail>
        data={segmentDetailList}
        columns={columns}
        renderCell={renderCell}
        autoHeight
      />
    </>
  )
}
