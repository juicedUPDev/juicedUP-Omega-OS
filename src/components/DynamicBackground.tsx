export default function DynamicBackground() {
  return (
    <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
      {/* Slow moving glowing orbs */}
      <div className="absolute top-[10%] left-[15%] w-[40vw] h-[40vw] max-w-[600px] max-h-[600px] bg-bento-blue/10 rounded-full blur-[100px] animate-float-slow"></div>
      <div className="absolute bottom-[5%] right-[10%] w-[45vw] h-[45vw] max-w-[700px] max-h-[700px] bg-bento-purple/10 rounded-full blur-[120px] animate-float-slower"></div>
      <div className="absolute top-[50%] right-[40%] w-[30vw] h-[30vw] max-w-[500px] max-h-[500px] bg-bento-green/5 rounded-full blur-[90px] animate-float-slow" style={{ animationDelay: '-5s' }}></div>

      {/* Animated Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(48,54,61,0.3)_1px,transparent_1px),linear-gradient(90deg,rgba(48,54,61,0.3)_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_90%_90%_at_50%_50%,black,transparent)] animate-pan-grid opacity-70"></div>
    </div>
  );
}
