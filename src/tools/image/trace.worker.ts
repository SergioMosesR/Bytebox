import tracer from 'imagetracerjs';

self.onmessage = ({ data }: MessageEvent<ImageData>) => {
  const svg = tracer.imagedataToSVG(data, {
    numberofcolors: 24,
    pathomit: 3,
    viewbox: true,
    roundcoords: 2,
    strokewidth: 0.4,
  });
  self.postMessage(svg);
};
