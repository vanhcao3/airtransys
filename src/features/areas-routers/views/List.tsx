import React, { useEffect, useRef, useState } from 'react';
import { Box, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogContentText, Grid, Input, ListItemText, TextField, Tooltip } from '@mui/material';
import STable, { type Column } from '../../../components/STable.tsx';
import { droneService } from '../../../services/index.ts';
import type { Drone } from '../../../interface/drone.interface.ts';
import { useNavigate } from 'react-router-dom';
import useDebounce from '../../../hooks/useDebounce.ts';
import { useNotification } from "../../../components/NotificationContext.tsx";
import SInput from "../../../components/SInput.tsx";
import RemoveRedEyeIcon from '@mui/icons-material/RemoveRedEye';
import SButton from "../../../components/SButton.tsx";
import { CBreadcrumbs } from '../../../components/common/CBreadcrumbs.tsx';
import { areaRouterService, flyRouterService } from '../../../services/droneService.ts';
import { dataFakeAreaRouter, dataFakeFlyRouter } from '../constants.ts';
import type { AreaRoutePoint } from '../types.ts';
import { Delete, Edit } from '@mui/icons-material';
import { VerifiedUser } from '@mui/icons-material';
import ListItemButton from '@mui/material/ListItemButton';
import List from '@mui/material/List';
import Divider from '@mui/material/Divider';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import CloseIcon from '@mui/icons-material/Close';
import Slide from '@mui/material/Slide';
import type { TransitionProps } from '@mui/material/transitions';
import { arrowLayer, MapDefault, MarkerLayer, polylineLayer } from '../../order/views/MapDefault.tsx';
import * as turf from '@turf/turf';
import { Source, Layer } from 'react-map-gl/mapbox';
import { current } from '@reduxjs/toolkit';
import { TDialog } from '../../../components/common/TDialog.tsx';

const Transition = React.forwardRef(function Transition(
  props: TransitionProps & { children: React.ReactElement<any, any> },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

const AreasRouters = () => {
  const mapRef = useRef<any>(null)
  const navigate = useNavigate();
  const { showNotification } = useNotification();

  const [filterValues, setFilterValues] = useState({
    keyword: '',
    page: 1,
    limit: 10,
  });

  const [searchKeyword, setSearchKeyword] = useState('');
  const [data, setData] = useState<AreaRoutePoint[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  const debouncedKeyword = useDebounce(filterValues.keyword, 400);

  const [open, setOpen] = React.useState(false);
  const [isConfirmDelete, setConfirmDelete] = React.useState(false);
  const [configDelete, setConfigDelete] = React.useState({ title: '', content: '' });
  const [nameArea, setNameArea] = React.useState('');
  const [markersGeoJSON, setMarkersGeoJSON] = React.useState<GeoJSON.FeatureCollection>();
  const [polylineGeoJSON, setPolylineGeoJSON] = React.useState<GeoJSON.Feature<GeoJSON.LineString> | null>(null);


  // State cho các marker (các điểm trên bản đồ)
  const [markers, setMarkers] = useState<Array<[number, number]>>([]);


  // Breadcrumbs mẫu (chuẩn IBreadcrumb)
  const breadcrumbs = [
    { title: 'Quản lý khu vực bay', current: true },
  ];

  // Khai báo columns cho bảng STable
  const columns: Column[] = [
    { id: 'index', label: '#', minWidth: 50 },
    { id: 'id', label: 'ID', minWidth: 50 },
    { id: 'name', label: 'Tên khu vực', minWidth: 120 },
    { id: 'des', label: 'Mô tả', minWidth: 150 },
    { id: 'actions', label: 'Thao tác', minWidth: 150, align: 'center' },
    // Thêm các cột khác nếu cần
  ];

  const handleClose = () => {
    setOpen(false);
  };
  const actDelete = (item: AreaRoutePoint) => {
    setConfirmDelete(true)
    setConfigDelete({ title: 'Xác nhận xóa', content: `Bạn có chắc chắn muốn xóa khu vực bay "${item.name}" không?` })
  };
  const handleConfirm = () => {
    console.log('Đã xác nhận xóa');
    setConfirmDelete(false)
    showNotification('Xóa khu vực bay thành công', 'success');
  };

  const getAreasRouter = async () => {
    setLoading(true);
    try {
      const res = await areaRouterService.getAll();

      setData(res);
    } catch {
      setData(dataFakeAreaRouter.map((v, i) => ({ ...v, index: i + 1, des: `Mô tả đường bay ...` })));
      // showNotification('Không thể tải danh sách drone, hiển thị dữ liệu mẫu', 'warning');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    setFilterValues((prev) => ({
      ...prev,
      keyword: searchKeyword,
      page: 1,
    }))
  }
  const actConfirm = async (item: AreaRoutePoint) => {

    const res = await areaRouterService.confirmArea(item.id).then(res => {
      showNotification('Đăng ký khu vực bay thành công', 'success');

    }).catch(err => {
      showNotification('Đăng ký khu vực bay thất bại', 'error');
    });
  }

  const renderCell = (item: AreaRoutePoint, columnId: string) => {
    switch (columnId) {
      case 'id':
        return <span>{item.id}</span>;
      case 'actions':
        return <div className='flex justify-center gap-1'>
          <Tooltip title="Duyệt cấp trên" placement="top" onClick={() => actConfirm(item)}>
            <IconButton aria-label="VerifiedUser">
              <VerifiedUser />
            </IconButton>
          </Tooltip>
          <Tooltip title="Sửa khu vực" placement="top">
            <IconButton aria-label="edit">
              <Edit />
            </IconButton>
          </Tooltip>
          <Tooltip title="Xóa đường bay" placement="top" onClick={() => actDelete(item)}>
            <IconButton aria-label="delete">
              <Delete />
            </IconButton>
          </Tooltip>
        </div>;
      default:
        return <span>{item[columnId as keyof AreaRoutePoint]}</span>;
    }
  };

  // const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
  //   event.preventDefault();
  //   const data = new FormData(event.currentTarget);
  //   // Lưu đường gấp khúc
  //   // console.log('Tọa độ đường bay:', polyline);
  //   console.log({ data });
  // }

  // Xử lý click trên bản đồ để thêm điểm vào đường gấp khúc
  // Khi click bản đồ, thêm marker mới
  const handleMapClick = (event: any) => {
    if (event?.lngLat) {
      setMarkers(prev => [...prev, [event.lngLat.lng, event.lngLat.lat]]);
    }
  };

  const handleMapLoad = (event: any) => {
    console.log('Map loaded successfully');
    const map = event.target;
    mapRef.current = map;
  };

  // Hàm reset marker và polyline
  const handleResetPolyline = () => {
    setMarkers([]);
  };


  // Tạo GeoJSON cho markers


  // Polyline nối các marker (chỉ tạo khi đủ 2 điểm)
  // let polylineGeoJSON: GeoJSON.Feature<GeoJSON.LineString> | null = null;
  // if (markers.length > 1) {
  //   polylineGeoJSON = turf.lineString(markers);
  // }

  const resetFrom = () => {
    setOpen(false)
    setMarkers([])
    getAreasRouter();
    setNameArea('')
  }
  const submitAreaRouter = () => {

    areaRouterService.addArea({ points: markers, supplier_id: "grab_01", name: nameArea }).then(res => {
      showNotification('Thêm khu vực bay thành công', 'success');

      setOpen(false);
      getAreasRouter();
    }).catch(err => {
      showNotification('Thêm khu vực bay thất bại', 'error');
      resetFrom()
    });
  }

  useEffect(() => {
    // fetchDrones();
  }, [debouncedKeyword, filterValues.page, filterValues.limit]);
  useEffect(() => {
    getAreasRouter();
  }, []);

  useEffect(() => {
    // polylineGeoJSON, setPolylineGeoJSON
    if (markers.length) {
      let listPoint = markers.map((coord, idx) =>
        turf.point(coord, { id: idx + 1 })
      )

      setMarkersGeoJSON(turf.featureCollection(listPoint));
      if (markers.length > 1) {
        setPolylineGeoJSON(turf.lineString([...markers, markers[0]]));
      }
    } else {
      setMarkersGeoJSON(turf.featureCollection([]));
    }

  }, [markers]);


  return (
    <>
      <CBreadcrumbs lists={breadcrumbs} />
      <div className="bg-wrapper flex flex-col gap-2">
        <div className="flex flex-row justify-between">
          <div className="flex items-center gap-2">
            <SInput
              type="text"
              placeholder="Tìm kiếm ..."
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
            />
            <SButton onClick={handleSearch}>Tìm kiếm</SButton>
          </div>
          <div>
            <Button variant="contained" color="primary" onClick={() => setOpen(true)}>Thêm</Button>
          </div>
        </div>

        {loading && (
          <div className="box-loading">
            <CircularProgress size={30} />
          </div>
        )}

        <STable<AreaRoutePoint>
          data={data}
          columns={columns}
          renderCell={renderCell}
          autoHeight
          onPaginationChange={(newPage, newRowsPerPage) => {
            setFilterValues(prev => ({
              ...prev,
              page: newPage + 1,
              limit: newRowsPerPage,
            }));
          }}
        />
      </div>
      <Dialog
        fullScreen
        open={open}
        onClose={handleClose}
        slots={{
          transition: Transition,
        }}
      >
        <AppBar sx={{ position: 'relative' }}>
          <Toolbar>
            <IconButton
              edge="start"
              color="inherit"
              onClick={handleClose}
              aria-label="close"
            >
              <CloseIcon />
            </IconButton>
            <Typography sx={{ ml: 2, flex: 1 }} variant="h6" component="div">
              Thêm khu vực bay
            </Typography>
            <Button autoFocus variant="contained" color="success" onClick={submitAreaRouter}>
              Lưu
            </Button>
          </Toolbar>
        </AppBar>
        <DialogContent>
          <Grid container spacing={2} sx={{ mb: 2 }}>
            <Grid size={4} >
              <TextField
                autoFocus
                required
                value={nameArea}
                onChange={(e) => setNameArea(e.target.value)}
                margin="dense"
                id="area-name"
                name="area-name"
                label="Nhập tên khu vực bay"
                type="text"
                fullWidth
                variant="standard"
              />
            </Grid>
          </Grid>
          <Box sx={{ height: 'calc(100vh - 200px)', width: '100%', position: 'relative' }}>
            <div style={{ position: 'absolute', zIndex: 2, right: 16, top: 16 }}>
              <Button variant="contained" color="secondary" onClick={handleResetPolyline}>Vẽ lại</Button>
            </div>
            <MapDefault
              zoom={12}
              mapStyle="https://airtransys.site:9443/ms-tile-server/styles/liberty/style.json"
              showNavigationControl={true}
              showFullscreenControl={false}
              onMapClick={handleMapClick}
              onMapLoad={handleMapLoad}
              className="delivery-map"
              style={{
                width: '100%',
                height: '100%',
                borderRadius: '8px',
                overflow: 'hidden'
              }}
            >
              {/* Hiển thị đường gấp khúc nếu có */}
              {markers.length > 0 && (
                <>
                  {/* Vẽ marker */}
                  <Source id="markers-source" type="geojson" data={markersGeoJSON}>
                    <Layer {...MarkerLayer} />
                  </Source>
                  {/* Vẽ polyline nối các marker */}
                  {markers.length > 1 && polylineGeoJSON && (
                    <Source id="polyline-source" type="geojson" data={polylineGeoJSON}>
                      <Layer {...polylineLayer} />
                    </Source>
                  )}
                </>
              )}
            </MapDefault>
          </Box>
        </DialogContent>
      </Dialog>
      <TDialog open={isConfirmDelete} configs={configDelete} handleClose={() => setConfirmDelete(false)} handleConfirm={handleConfirm} />
    </>
  );
};

export default AreasRouters;
