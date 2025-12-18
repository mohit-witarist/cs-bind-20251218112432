import { useRef, useEffect } from "react";
import { Box, Text } from "@react-three/drei";
import * as THREE from "three";

export const RemotePlayer = ({ player }: { player: any }) => {
  const group = useRef<THREE.Group>(null!);

  useEffect(() => {
    if (group.current) {
      group.current.position.set(...(player.position as [number, number, number]));
      group.current.rotation.set(...(player.rotation as [number, number, number]));
    }
  }, [player.position, player.rotation]);

  return (
    <group ref={group}>
      {/* Body */}
      <Box args={[0.8, 1.6, 0.4]} castShadow userData={{ playerId: player.id }}>
        <meshStandardMaterial color={player.team === 'CT' ? '#2b4f81' : '#812b2b'} />
      </Box>
      
      {/* Head */}
      <Box args={[0.4, 0.4, 0.4]} position={[0, 1, 0]} castShadow userData={{ playerId: player.id }}>
        <meshStandardMaterial color="#f5c1a1" />
      </Box>

      {/* Name Tag */}
      <Text
        position={[0, 1.5, 0]}
        fontSize={0.2}
        color="white"
        anchorX="center"
        anchorY="middle"
      >
        {player.id.slice(0, 4)} ({player.health}HP)
      </Text>
    </group>
  );
};
