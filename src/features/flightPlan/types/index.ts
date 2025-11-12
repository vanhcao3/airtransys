export enum SegmentStatus {
  UNKNOWN = 0,
  UNFINISHED = 1,
  FINISHED = 2,
}

export enum SegmentType {
  UNKNOWN = 0,
  PRE_DELIVERY = 1,
  IN_DELIVERY = 2,
  RETURN_DELIVERY = 3,
}

export interface Segment {
  segment_index: number
  flight_lane_id: string
  segmenet_type: SegmentType
  segment_status: SegmentStatus
  source: string
  dest: string
  drone_id: string
}

export interface AT_Order {
  id: string
  source: string
  dest: string
  drone_id: string
  segments: Segment[]
  created_at: number
  created_by: string
  order_status: number
  weight: number
  size: number
}

export interface WayPointDetail {
  longitude: number
  latitude: number
  altitude: number
  polar_velocity: {
    speed: number
    heading: number
  }
  eta: number
}

export interface FlightLane {
  id: string
  offset: number
  position: WayPointDetail[]
  start_locker_id: string
  end_locker_id: string
}
