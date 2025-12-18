import { Canvas } from "@react-three/fiber";
import { PointerLockControls, Sky, Environment, Stars, ContactShadows } from "@react-three/drei";
import { Physics } from "@react-three/rapier";
import { Suspense, useEffect } from "react";
import { Player } from "./components/Player";
import { RemotePlayer } from "./components/RemotePlayer";
import { Map } from "./components/Map";
import { HUD } from "./ui/HUD";
import { useGameStore } from "./state/useGameStore";

function Experience() {
  const { players, localId } = useGameStore();

  return (
    <>
      <Sky sunPosition={[100, 20, 100]} />
      <Environment preset="night" />
      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} intensity={1.5} castShadow />

      <Physics gravity={[0, -9.81, 0]}>
        <Map />
        <Player />
        
        {/* Remote Players */}
        {Object.values(players).map((p: any) => (
          p.id !== localId && <RemotePlayer key={p.id} player={p} />
        ))}
        
        <ContactShadows 
          position={[0, 0.01, 0]} 
          opacity={0.4} 
          scale={20} 
          blur={2} 
          far={4.5} 
        />
      </Physics>

      <PointerLockControls />
    </>
  );
}

export default function App() {
  const initSocket = useGameStore(state => state.initSocket);

  useEffect(() => {
    initSocket();
  }, [initSocket]);

  return (
    <div className="w-full h-full bg-slate-900">
      <Suspense fallback={null}>
        <Canvas shadows camera={{ fov: 75 }}>
          <Experience />
        </Canvas>
      </Suspense>
      <HUD />
    </div>
  );
}
