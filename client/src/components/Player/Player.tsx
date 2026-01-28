import React, { useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { RigidBody, CapsuleCollider } from '@react-three/rapier';
import * as THREE from 'three';
import { useGameStore } from '../../stores/gameStore';

const MOVE_SPEED = 5;
const SPRINT_MULTIPLIER = 2;
const JUMP_FORCE = 5;

interface KeyState {
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
  sprint: boolean;
  jump: boolean;
}

const Player: React.FC = () => {
  const { camera } = useThree();
  const rigidBodyRef = useRef<any>(null);
  const updatePlayerPosition = useGameStore((state) => state.updatePlayerPosition);
  const playerPosition = useGameStore((state) => state.playerPosition);
  
  const keysPressed = useRef<KeyState>({
    forward: false,
    backward: false,
    left: false,
    right: false,
    sprint: false,
    jump: false,
  });

  const isGrounded = useRef(true);
  const stamina = useRef(100);
  const cameraOffset = new THREE.Vector3(0, 5, 10);
  const cameraTarget = new THREE.Vector3();

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          keysPressed.current.forward = true;
          break;
        case 'KeyS':
        case 'ArrowDown':
          keysPressed.current.backward = true;
          break;
        case 'KeyA':
        case 'ArrowLeft':
          keysPressed.current.left = true;
          break;
        case 'KeyD':
        case 'ArrowRight':
          keysPressed.current.right = true;
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
          keysPressed.current.sprint = true;
          break;
        case 'Space':
          keysPressed.current.jump = true;
          break;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          keysPressed.current.forward = false;
          break;
        case 'KeyS':
        case 'ArrowDown':
          keysPressed.current.backward = false;
          break;
        case 'KeyA':
        case 'ArrowLeft':
          keysPressed.current.left = false;
          break;
        case 'KeyD':
        case 'ArrowRight':
          keysPressed.current.right = false;
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
          keysPressed.current.sprint = false;
          break;
        case 'Space':
          keysPressed.current.jump = false;
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // Update player movement and camera
  useFrame((state, delta) => {
    if (!rigidBodyRef.current) return;

    const rb = rigidBodyRef.current;
    const velocity = rb.linvel();
    const position = rb.translation();

    // Calculate movement direction
    const direction = new THREE.Vector3();
    const frontVector = new THREE.Vector3(0, 0, Number(keysPressed.current.backward) - Number(keysPressed.current.forward));
    const sideVector = new THREE.Vector3(Number(keysPressed.current.left) - Number(keysPressed.current.right), 0, 0);

    direction.subVectors(frontVector, sideVector).normalize();

    // Apply sprint
    let speed = MOVE_SPEED;
    if (keysPressed.current.sprint && stamina.current > 0) {
      speed *= SPRINT_MULTIPLIER;
      stamina.current = Math.max(0, stamina.current - delta * 10);
    } else {
      stamina.current = Math.min(100, stamina.current + delta * 5);
    }

    // Rotate direction based on camera
    direction.applyAxisAngle(new THREE.Vector3(0, 1, 0), camera.rotation.y);

    // Apply velocity
    rb.setLinvel({
      x: direction.x * speed,
      y: velocity.y,
      z: direction.z * speed,
    }, true);

    // Jump
    if (keysPressed.current.jump && isGrounded.current) {
      rb.setLinvel({ x: velocity.x, y: JUMP_FORCE, z: velocity.z }, true);
      keysPressed.current.jump = false;
      isGrounded.current = false;
    }

    // Check if grounded (simplified)
    if (Math.abs(velocity.y) < 0.1) {
      isGrounded.current = true;
    }

    // Update camera position
    cameraTarget.set(position.x, position.y + 2, position.z);
    const idealCameraPosition = cameraTarget.clone().add(
      new THREE.Vector3(
        Math.sin(camera.rotation.y) * cameraOffset.z,
        cameraOffset.y,
        Math.cos(camera.rotation.y) * cameraOffset.z
      )
    );

    camera.position.lerp(idealCameraPosition, 0.1);
    camera.lookAt(cameraTarget);

    // Update global store
    const currentDistrict = getDistrictName(position.x, position.z);
    updatePlayerPosition({
      x: position.x,
      y: position.y,
      z: position.z,
      district: currentDistrict,
    });
  });

  return (
    <RigidBody
      ref={rigidBodyRef}
      colliders={false}
      mass={1}
      type="dynamic"
      position={[playerPosition.x, 2, playerPosition.z]}
      enabledRotations={[false, false, false]}
      linearDamping={0.5}
    >
      <CapsuleCollider args={[0.7, 0.3]} />
      <mesh castShadow>
        <capsuleGeometry args={[0.3, 1.4, 8, 16]} />
        <meshStandardMaterial color="#4ecdc4" />
      </mesh>
    </RigidBody>
  );
};

// Helper function to determine district based on position
function getDistrictName(x: number, z: number): string {
  const distance = Math.sqrt(x * x + z * z);
  
  if (distance < 50) return 'Genesis Plaza';
  if (z < -200 && z > -400) return 'Neon District';
  if (x > 200 && x < 400) return 'Green Forest Zone';
  if (x < -200 && x > -400) return 'Industrial Megastructure';
  if (distance > 1000) return 'Outer Rim';
  
  return 'Unknown District';
}

export default Player;

// Location: client/src/components/Player/Player.tsx
