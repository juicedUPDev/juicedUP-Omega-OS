import { motion } from 'motion/react';

interface JuiceCubeProps {
  activeFace: string;
  onFaceSelect: (face: string) => void;
}

export default function JuiceCube({ activeFace, onFaceSelect }: JuiceCubeProps) {
  // Mapping active face to cube rotation
  const getRotation = () => {
    switch (activeFace) {
      case 'Front': return { rotateX: 0, rotateY: 0 };
      case 'Back': return { rotateX: 0, rotateY: 180 };
      case 'Left': return { rotateX: 0, rotateY: 90 };
      case 'Right': return { rotateX: 0, rotateY: -90 };
      case 'Top': return { rotateX: -90, rotateY: 0 };
      case 'Bottom': return { rotateX: 90, rotateY: 0 };
      default: return { rotateX: 0, rotateY: 0 };
    }
  };

  const currentRotation = getRotation();

  // Face size 160px => translateZ(80px)
  const faces = [
    { id: 'Front', label: 'Hustle Hack', transform: 'translateZ(80px)', borderColor: 'border-bento-blue', bgColor: 'bg-bento-blue/5', textColor: 'text-bento-blue' },
    { id: 'Back', label: 'Knowledge Vault', transform: 'rotateY(180deg) translateZ(80px)', borderColor: 'border-bento-purple', bgColor: 'bg-bento-purple/5', textColor: 'text-bento-purple' },
    { id: 'Left', label: 'Agents', transform: 'rotateY(-90deg) translateZ(80px)', borderColor: 'border-bento-purple', bgColor: 'bg-bento-purple/5', textColor: 'text-bento-purple' },
    { id: 'Right', label: 'Workflows', transform: 'rotateY(90deg) translateZ(80px)', borderColor: 'border-bento-green', bgColor: 'bg-bento-green/5', textColor: 'text-bento-green' },
    { id: 'Top', label: 'MCP', transform: 'rotateX(90deg) translateZ(80px)', borderColor: 'border-bento-border', bgColor: 'bg-bento-inner', textColor: 'text-bento-text' },
    { id: 'Bottom', label: 'Sovereign Vault', transform: 'rotateX(-90deg) translateZ(80px)', borderColor: 'border-bento-yellow', bgColor: 'bg-bento-yellow/5', textColor: 'text-bento-yellow' },
  ];

  return (
    <div className="perspective-1000 w-40 h-40 group">
      <motion.div
        className="relative w-full h-full transform-style-3d cursor-pointer"
        animate={{
          rotateX: currentRotation.rotateX,
          rotateY: currentRotation.rotateY,
        }}
        transition={{ type: "spring", stiffness: 60, damping: 15 }}
        whileHover={{ scale: 1.05 }}
      >
        {faces.map((face) => (
          <div
            key={face.id}
            onClick={(e) => {
              e.stopPropagation();
              onFaceSelect(face.id);
            }}
            className={`absolute w-full h-full bento-inner flex flex-col items-center justify-center text-center p-4 backface-hidden border ${face.borderColor} shadow-[inset_0_0_20px_rgba(0,0,0,0.3)]`}
            style={{ transform: face.transform, backfaceVisibility: 'visible' }}
          >
            <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity ${face.bgColor}`} />
            <span className={`text-[11px] font-bold uppercase tracking-widest font-mono z-10 ${face.textColor}`}>
              {face.label}
            </span>
            <div className="absolute top-2 left-2 text-[8px] text-bento-muted font-mono z-10">{face.id.substring(0,2).toUpperCase()}</div>
            <div className="absolute bottom-2 right-2 w-1 h-1 rounded-full bg-current opacity-40 z-10"></div>
          </div>
        ))}
      </motion.div>
    </div>
  );
}
