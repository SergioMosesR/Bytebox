declare module 'imagetracerjs' {
  const tracer: {
    imagedataToSVG(
      data: ImageData,
      options: Record<string, number | boolean>,
    ): string;
  };
  export default tracer;
}
