import { RigidBody } from "@react-three/rapier";
import { Box, Plane } from "@react-three/drei";

export const Map = () => {
  return (
    <group>
      {/* Ground */}
      <RigidBody type="fixed" friction={1}>
        <Plane args={[100, 100]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <meshStandardMaterial color="#333" />
        </Plane>
      </RigidBody>

      {/* Outer Walls */}
      <RigidBody type="fixed">
        <Box args={[100, 10, 1]} position={[0, 5, 50]}>
          <meshStandardMaterial color="#444" />
        </Box>
        <Box args={[100, 10, 1]} position={[0, 5, -50]}>
          <meshStandardMaterial color="#444" />
        </Box>
        <Box args={[1, 10, 100]} position={[50, 5, 0]}>
          <meshStandardMaterial color="#444" />
        </Box>
        <Box args={[1, 10, 100]} position={[-50, 5, 0]}>
          <meshStandardMaterial color="#444" />
        </Box>
      </RigidBody>

      {/* Crates and Obstacles (Dust-like layout) */}
      <Obstacle position={[10, 1, 10]} args={[2, 2, 2]} color="#8b4513" />
      <Obstacle position={[10, 1, 12]} args={[2, 2, 2]} color="#a0522d" />
      <Obstacle position={[12, 1, 10]} args={[2, 2, 2]} color="#5d2906" />
      
      <Obstacle position={[-15, 2, -15]} args={[4, 4, 4]} color="#666" />
      <Obstacle position={[20, 1, -10]} args={[2, 8, 2]} color="#777" />
      
      {/* Central Pillar */}
      <Obstacle position={[0, 5, 0]} args={[4, 10, 4]} color="#222" />
    </group>
  );
};

const Obstacle = ({ position, args, color }: any) => (
  <RigidBody type="fixed" position={position}>
    <Box args={args} castShadow receiveShadow>
      <meshStandardMaterial color={color} />
    </Box>
  </RigidBody>
);
