import { useEffect, useState } from 'react'
import OrderSample from './OrderSample.json'
import './testScreenStyle.scss'
import apiClient from '../../utils/api'
import { convertArrayToObjects } from '../../utils/format'
import { Button, Typography } from '@mui/material'

const getOrderStatusByEnum = (status: number) => {
  switch (status) {
    case 1:
      return 'ĐÃ TẠO'
    case 2:
      return 'ĐANG GIAO'
    case 3:
      return 'ĐÃ GIAO'
    default:
      return 'KHÔNG XÁC ĐỊNH'
  }
}

const getOrderPriorityByEnum = (priority: number) => {
  switch (priority) {
    case 1:
      return 'BÌNH THƯỜNG'
    case 2:
      return 'ƯU TIÊN'

    default:
      return 'KHÔNG XÁC ĐỊNH'
  }
}

const getSegmentStatusByEnum = (status: number) => {
  switch (status) {
    case 0:
      return 'CHƯA BẮT ĐẦU'
    case 1:
      return 'ĐANG HOÀN THÀNH'
    case 2:
      return 'ĐÃ HOÀN THÀNH'

    default:
      return 'KHÔNG XÁC ĐỊNH'
  }
}

export const TestScreen = () => {
  const [hubs, setHubs] = useState<Record<string, any>>({})
  const [isRefetch, setIsRefetch] = useState<boolean>(false)
  const [recentCommand, setRecentCommand] = useState<any>({})
  const [finishedButton, setFinishedButton] = useState<Array<string>>([])
  const [finishedTimestamp, setFinishedTimestamp] = useState<Array<any>>([])

  console.log('finishedTimestamp', finishedTimestamp)

  const [currentOrder, setCurrentOrder] = useState<any>({
    source: 'c0088490-d4c9-4e35-93e6-59234c1ac20c',
    // source: 'f7de2f41-6eaa-462c-9a87-3acd64d545c5',

    dest: 'kiob1',
    // dest: 'f7de2f41-6eaa-462c-9a87-3acd64d545c5',
    weight: 3,
    size: 5,
    priority: 1,
    created_by: 'hunglq',
  })

  useEffect(() => {
    const allHubAndLockers: any[] = []
    apiClient.get('/at-locker/hubs').then((res) => {
      console.log(res.data)
      allHubAndLockers.push(...res.data)
      res.data.forEach((hub: any) => {
        if (hub.lockers) allHubAndLockers.push(...hub.lockers)
      })
      setHubs(convertArrayToObjects(allHubAndLockers, 'id'))
    })
  }, [])

  useEffect(() => {
    if (!currentOrder.id) return
    if (!isRefetch) return
    apiClient.get('/at-order/orders/' + currentOrder.id).then((res) => {
      setCurrentOrder(res.data)
      setIsRefetch(false)
    })
  }, [isRefetch, currentOrder])

  const handleCreateOrder = () => {
    const orderCreate = {
      source: 'c0088490-d4c9-4e35-93e6-59234c1ac20c',
      // source: 'f7de2f41-6eaa-462c-9a87-3acd64d545c5',
      dest: 'kiob1',
      // dest: 'f7de2f41-6eaa-462c-9a87-3acd64d545c5',
      weight: 3,
      size: 5,
      priority: 1,
      created_by: 'hunglq',
      order_status: 0,
    }
    apiClient.post('/at-order/orders', orderCreate).then((res) => {
      setCurrentOrder(res.data)
    })
  }

  useEffect(() => {
    if (!currentOrder.id) return

    const intervalOrder = setInterval(() => {
      apiClient.get(`/at-order/orders/${currentOrder.id}`).then((res) => {
        setCurrentOrder(res.data)
      })
    }, 1000)

    return () => {
      clearInterval(intervalOrder)
    }
  }, [currentOrder])

  const handleStartSegment = (segmentIndex: number) => {
    if (!currentOrder.id) return
    if (!currentOrder.segments[segmentIndex - 1]) {
      console.log('no segment with index', segmentIndex)
      return
    }
    const segmentInfo = currentOrder.segments[segmentIndex - 1]
    const command = {
      command_type: 1,
      order_id: currentOrder.id,
      segment_index: segmentIndex,
      gcs_id: 'gcs01',
      source: segmentInfo.source,
      is_request: true,
      drone_id: segmentInfo.drone_id,
      content: 'start',
      created_by: 'hunglq',
      created_at: new Date().getTime(),
      updated_by: 'hunglq',
      updated_at: new Date().getTime(),
      command_status: 1,
    }

    apiClient.post('/at-command/commands', command).then((res: any) => {
      console.log(res.data)
      setRecentCommand(res.data)
      setIsRefetch(true)
      setFinishedButton((prev) => [...prev, `start_${segmentIndex}`])
      const newTimestampStatus: Array<any> = [...finishedTimestamp]
      if (newTimestampStatus[segmentIndex - 1]) {
        newTimestampStatus[segmentIndex - 1].push({
          cmd: 'start',
          time: res.data.updated_at,
        })
      } else {
        newTimestampStatus[segmentIndex - 1] = [{ cmd: 'start', time: res.data.updated_at }]
      }
      setFinishedTimestamp(newTimestampStatus)
    })
  }

  const handleSimulateACK = (segmentIndex: number) => {
    if (!recentCommand.id) return
    const ackCommand = { ...recentCommand, command_status: 2 }
    apiClient.put('/at-command/commands/' + recentCommand.id, ackCommand).then((res: any) => {
      setRecentCommand(res.data)
      setIsRefetch(true)
      setFinishedButton((prev) => [...prev, `ack_${segmentIndex}`])
      const newTimestampStatus: Array<any> = [...finishedTimestamp]
      if (newTimestampStatus[segmentIndex - 1]) {
        newTimestampStatus[segmentIndex - 1].push({
          cmd: 'ack',
          time: res.data.updated_at,
        })
      } else {
        newTimestampStatus[segmentIndex - 1] = [{ cmd: 'ack', time: res.data.updated_at }]
      }
      setFinishedTimestamp(newTimestampStatus)
    })
  }

  const handleFinishSegment = (segmentIndex: number) => {
    if (!currentOrder.id) return
    const segmentInfo = currentOrder.segments[segmentIndex - 1]
    const command = {
      command_type: 2,
      order_id: currentOrder.id,
      segment_index: segmentIndex,
      gcs_id: 'gcs01',
      source: segmentInfo.source,
      is_request: true,
      drone_id: segmentInfo.drone_id,
      content: 'finish',
      created_by: 'hunglq',
      created_at: new Date().getTime(),
      updated_by: 'hunglq',
      updated_at: new Date().getTime(),
    }
    apiClient.post('/at-command/commands', command).then((res: any) => {
      console.log(res.data)
      setRecentCommand(res.data)
      setIsRefetch(true)
      setFinishedButton((prev) => [...prev, `finish_${segmentIndex}`])
      const newTimestampStatus: Array<any> = [...finishedTimestamp]
      if (newTimestampStatus[segmentIndex - 1]) {
        newTimestampStatus[segmentIndex - 1].push({
          cmd: 'finish',
          time: res.data.updated_at,
        })
      } else {
        newTimestampStatus[segmentIndex - 1] = [{ cmd: 'finish', time: res.data.updated_at }]
      }
      setFinishedTimestamp(newTimestampStatus)
    })
  }

  return (
    <>
      <div style={{ marginTop: '5px' }}>
        <Button variant="contained" onClick={handleCreateOrder}>
          Tạo đơn
        </Button>
      </div>

      <div className="order-wrapper" style={{ marginTop: '20px' }}>
        <Typography variant="h6">Thông tin đơn hiện tại</Typography>
        <div className="order-field">
          <div className="order-label">Điểm giao:</div>
          <div className="order-value">{hubs[currentOrder.source]?.name}</div>
        </div>

        <div className="order-field">
          <div className="order-label">Điểm nhận:</div>
          <div className="order-value">{hubs[currentOrder.dest]?.name}</div>
        </div>

        <div className="order-field">
          <div className="order-label">Khối lượng (kg):</div>
          <div className="order-value">{currentOrder.weight}</div>
        </div>

        <div className="order-field">
          <div className="order-label">Độ ưu tiên:</div>
          <div className="order-value">{getOrderPriorityByEnum(currentOrder.priority)}</div>
        </div>

        <div className="order-field">
          <div className="order-label">Trạng thái:</div>
          <div className="order-value">{getOrderStatusByEnum(currentOrder.order_status)}</div>
        </div>

        <div className="order-field">
          <div className="order-label">Số chặng bay</div>
          <div className="order-value">{currentOrder.segments?.length || 'KHÔNG XÁC ĐỊNH'}</div>
        </div>
      </div>

      {currentOrder.segments && (
        <>
          {currentOrder.segments.map((segment: any, index: number) => {
            return (
              <>
                <div
                  key={`segment_${index}`}
                  className="order-wrapper"
                  style={{ marginTop: '20px' }}
                >
                  <div className="order-field">
                    <div className="order-label">Điểm bắt đầu:</div>
                    <div className="order-value">{hubs[segment.source]?.name}</div>
                  </div>

                  <div className="order-field">
                    <div className="order-label">Điểm kết thúc:</div>
                    <div className="order-value">{hubs[segment.dest]?.name}</div>
                  </div>

                  <div className="order-field">
                    <div className="order-label">Drone ID:</div>
                    <div className="order-value">{segment.drone_id}</div>
                  </div>

                  <div className="order-field">
                    <div className="order-label">Trạng thái chặng bay:</div>
                    <div className="order-value">
                      {getSegmentStatusByEnum(segment.segment_status || 0)}
                    </div>
                  </div>

                  <div className="order-field">
                    <div className="order-label">Thời gian bắt đầu:</div>
                    <div className="order-value">
                      {new Date(
                        (finishedTimestamp[segment.segment_index - 1] || [])[0]?.time || 0,
                      ).toLocaleString() || 'KHÔNG XÁC ĐỊNH'}
                    </div>
                  </div>

                  <div className="order-field">
                    <div className="order-label">Thời gian kết thúc:</div>
                    <div className="order-value">
                      {new Date(
                        (finishedTimestamp[segment.segment_index - 1] || [])[2]?.time || 0,
                      ).toLocaleString() || 'KHÔNG XÁC ĐỊNH'}
                    </div>
                  </div>
                </div>
                <div
                  style={{ marginTop: '10px', display: 'flex', gap: '10px', flexDirection: 'row' }}
                >
                  <Button
                    variant="contained"
                    disabled={finishedButton.includes(`start_${segment.segment_index}`)}
                    onClick={() => handleStartSegment(segment.segment_index)}
                  >
                    Bắt đầu
                  </Button>
                  <Button
                    disabled={finishedButton.includes(`ack_${segment.segment_index}`)}
                    variant="contained"
                    onClick={() => handleSimulateACK(segment.segment_index)}
                  >
                    Xác nhận
                  </Button>
                  <Button
                    variant="contained"
                    disabled={finishedButton.includes(`finish_${segment.segment_index}`)}
                    onClick={() => handleFinishSegment(segment.segment_index)}
                  >
                    Kết thúc
                  </Button>
                </div>
              </>
            )
          })}
        </>
      )}
    </>
  )
}
