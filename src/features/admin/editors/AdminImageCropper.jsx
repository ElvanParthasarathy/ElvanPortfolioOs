import React, { useState, useCallback } from 'react';
import Cropper from 'react-easy-crop';
import { 
  Box, Typography, Button, Paper, Slider, ToggleButtonGroup, ToggleButton, IconButton, Divider
} from '@mui/material';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import DownloadIcon from '@mui/icons-material/Download';
import CropIcon from '@mui/icons-material/Crop';
import AdminThemeProvider from '../AdminThemeProvider';
import getCroppedImg from '~/shared/utils/cropImage';

const AdminImageCropper = () => {
  const [imageSrc, setImageSrc] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [cropShape, setCropShape] = useState('rect');
  const [aspect, setAspect] = useState(1); // 1:1 default

  const onCropComplete = useCallback((croppedArea, croppedAreaPixels) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const handleFileChange = async (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      let imageDataUrl = await readFile(file);
      setImageSrc(imageDataUrl);
    }
  };

  const handleDownload = async () => {
    try {
      const croppedImage = await getCroppedImg(
        imageSrc,
        croppedAreaPixels,
        rotation
      );
      
      // Download it
      const a = document.createElement('a');
      a.href = croppedImage;
      a.download = `cropped-image-${Date.now()}.png`;
      a.click();
    } catch (e) {
      console.error(e);
      alert("Failed to crop image.");
    }
  };

  return (
    <AdminThemeProvider>
      <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: 'background.default', color: 'text.primary' }}>
        
        {/* Header */}
        <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <CropIcon /> Image Cropper
          </Typography>
          <Button 
            variant="contained" 
            component="label" 
            startIcon={<UploadFileIcon />}
            size="small"
          >
            Upload Image
            <input type="file" hidden accept="image/*" onChange={handleFileChange} />
          </Button>
        </Box>

        {/* Content Area */}
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', p: 2, overflow: 'auto' }}>
          {!imageSrc ? (
            <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', opacity: 0.5 }}>
              <CropIcon sx={{ fontSize: 64, mb: 2 }} />
              <Typography variant="body1">Upload an image to start cropping</Typography>
            </Box>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, flex: 1 }}>
              
              <Paper sx={{ position: 'relative', flex: 1, minHeight: 300, overflow: 'hidden', borderRadius: 2 }}>
                <Cropper
                  image={imageSrc}
                  crop={crop}
                  zoom={zoom}
                  rotation={rotation}
                  aspect={aspect}
                  cropShape={cropShape}
                  showGrid={true}
                  onCropChange={setCrop}
                  onCropComplete={onCropComplete}
                  onZoomChange={setZoom}
                  onRotationChange={setRotation}
                />
              </Paper>

              <Paper sx={{ p: 2, borderRadius: 2 }}>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 4, alignItems: 'center' }}>
                  
                  {/* Controls */}
                  <Box sx={{ flex: 1, minWidth: 200 }}>
                    <Typography gutterBottom variant="body2">Zoom</Typography>
                    <Slider
                      value={zoom}
                      min={1}
                      max={3}
                      step={0.1}
                      onChange={(e, zoom) => setZoom(zoom)}
                    />
                  </Box>

                  <Box sx={{ flex: 1, minWidth: 200 }}>
                    <Typography gutterBottom variant="body2">Rotation</Typography>
                    <Slider
                      value={rotation}
                      min={0}
                      max={360}
                      step={1}
                      onChange={(e, rotation) => setRotation(rotation)}
                    />
                  </Box>

                  <Divider orientation="vertical" flexItem />

                  <Box>
                    <Typography gutterBottom variant="body2">Shape</Typography>
                    <ToggleButtonGroup
                      value={cropShape}
                      exclusive
                      onChange={(e, val) => val && setCropShape(val)}
                      size="small"
                    >
                      <ToggleButton value="rect">Rect</ToggleButton>
                      <ToggleButton value="round">Round</ToggleButton>
                    </ToggleButtonGroup>
                  </Box>

                  <Box>
                    <Typography gutterBottom variant="body2">Aspect Ratio</Typography>
                    <ToggleButtonGroup
                      value={aspect}
                      exclusive
                      onChange={(e, val) => val && setAspect(val)}
                      size="small"
                    >
                      <ToggleButton value={1}>1:1</ToggleButton>
                      <ToggleButton value={4/3}>4:3</ToggleButton>
                      <ToggleButton value={16/9}>16:9</ToggleButton>
                    </ToggleButtonGroup>
                  </Box>

                  <Divider orientation="vertical" flexItem />

                  <Button 
                    variant="contained" 
                    color="primary"
                    startIcon={<DownloadIcon />}
                    onClick={handleDownload}
                    sx={{ alignSelf: 'flex-end', mb: 0.5 }}
                  >
                    Download Crop
                  </Button>
                </Box>
              </Paper>
            </Box>
          )}
        </Box>
      </Box>
    </AdminThemeProvider>
  );
};

function readFile(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.addEventListener('load', () => resolve(reader.result), false);
    reader.readAsDataURL(file);
  });
}

export default AdminImageCropper;
