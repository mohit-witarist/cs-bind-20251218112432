import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Box } from "@react-three/drei";
import * as THREE from "three";

export const Weapon = ({ isShooting }: { isShooting: boolean }) => {
  const group = useRef<THREE.Group>(null!);

  useFrame((state) => {
    // Sway animation
    const t = state.clock.getElapsedTime();
    group.current.position.y = -0.4 + Math.sin(t * 2) * 0.01;
    group.current.position.x = 0.5 + Math.cos(t * 1) * 0.01;
    
    // Recoil
    if (isShooting) {
      group.current.position.z = 0.2;
      group.current.rotation.x = -0.1;
    } else {
      group.current.position.z = THREE.MathUtils.lerp(group.current.position.z, 0, 0.1);
      group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, 0, 0.1);
    }
  });

  return (
    <group ref={group}>
      {/* Gun Body */}
      <Box args={[0.1, 0.15, 0.5]} position={[0, 0, -0.2]}>
        <meshStandardMaterial color="#222" />
      </Box>
      {/* Barrel */}
      <Box args={[0.04, 0.04, 0.3]} position={[0, 0.04, -0.5]}>
        <meshStandardMaterial color="#111" />
      </Box>
      {/* Handle */}
      <Box args={[0.08, 0.2, 0.1]} position={[0, -0.15, -0.1]}>
        <meshStandardMaterial color="#333" />
      </Box>
    </group>
  );
};
