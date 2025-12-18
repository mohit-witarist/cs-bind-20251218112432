import { useRef, useState, useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { RigidBody, CapsuleCollider, useRapier } from "@react-three/rapier";
import * as THREE from "three";
import { useFPSControls } from "../hooks/useFPSControls";
import { useGameStore } from "../state/useGameStore";
import { Weapon } from "./Weapon";

const MOVE_SPEED = 5;
const JUMP_FORCE = 4;

export const Player = () => {
  const { forward, backward, left, right, jump } = useFPSControls();
  const rb = useRef<any>(null!);
  const { camera } = useThree();
  const rapier = useRapier();
  const [isShooting, setIsShooting] = useState(false);
  
  const updateLocalMove = useGameStore(s => s.updateLocalMove);
  const shoot = useGameStore(s => s.shoot);
  const hitPlayer = useGameStore(s => s.hitPlayer);
  const localId = useGameStore(s => s.localId);

  // Crosshair raycaster
  const raycaster = new THREE.Raycaster();

  useEffect(() => {
    const handleMouseDown = () => {
      setIsShooting(true);
      
      // Hit detection
      raycaster.setFromCamera({ x: 0, y: 0 }, camera);
      const scene = camera.parent;
      if (scene) {
        const intersects = raycaster.intersectObjects(scene.children, true);
        const hit = intersects.find(i => i.object.userData?.playerId && i.object.userData.playerId !== localId);
        
        if (hit) {
          hitPlayer(hit.object.userData.playerId);
        }
      }

      shoot(
        camera.position.toArray() as [number, number, number],
        camera.getWorldDirection(new THREE.Vector3()).toArray() as [number, number, number]
      );

      setTimeout(() => setIsShooting(false), 100);
    };

    window.addEventListener("mousedown", handleMouseDown);
    return () => window.removeEventListener("mousedown", handleMouseDown);
  }, [camera, localId]);

  useFrame((state) => {
    if (!rb.current) return;

    const velocity = rb.current.linvel();
    const translation = rb.current.translation();

    // Movement relative to camera
    const forwardVec = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
    const rightVec = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
    forwardVec.y = 0;
    rightVec.y = 0;
    forwardVec.normalize();
    rightVec.normalize();

    const x = (right ? 1 : 0) - (left ? 1 : 0);
    const z = (backward ? 1 : 0) - (forward ? 1 : 0);

    const moveVec = new THREE.Vector3()
      .addScaledVector(forwardVec, -z)
      .addScaledVector(rightVec, x)
      .multiplyScalar(MOVE_SPEED);

    rb.current.setLinvel({ x: moveVec.x, y: velocity.y, z: moveVec.z }, true);

    // Jump logic (simple ground check)
    if (jump && Math.abs(velocity.y) < 0.1) {
      rb.current.applyImpulse({ x: 0, y: JUMP_FORCE, z: 0 }, true);
    }

    // Camera follow
    camera.position.set(translation.x, translation.y + 0.6, translation.z);

    // Network Sync
    updateLocalMove(
      [translation.x, translation.y, translation.z],
      [camera.rotation.x, camera.rotation.y, camera.rotation.z]
    );
  });

  return (
    <RigidBody
      ref={rb}
      colliders={false}
      enabledRotations={[false, false, false]}
      position={[0, 5, 0]}
      friction={0}
      type="dynamic"
    >
      <CapsuleCollider args={[0.4, 0.4]} />
      <group position={[0, 0.6, 0]}>
         <Weapon isShooting={isShooting} />
      </group>
    </RigidBody>
  );
};
