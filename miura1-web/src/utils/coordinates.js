import * as THREE from 'three';

/**
 * Converts Latitude and Longitude to a 3D Vector3 on a sphere.
 * @param {number} lat - Latitude in degrees
 * @param {number} lon - Longitude in degrees
 * @param {number} radius - Radius of the sphere
 * @returns {THREE.Vector3} - The 3D position
 */
export const latLonToVector3 = (lat, lon, radius) => {
    const phi = (90 - lat) * (Math.PI / 180);
    const theta = (lon + 180) * (Math.PI / 180);

    const x = -(radius * Math.sin(phi) * Math.cos(theta));
    const z = radius * Math.sin(phi) * Math.sin(theta);
    const y = radius * Math.cos(phi);

    return new THREE.Vector3(x, y, z);
};

/**
 * Calculates the rotation quaternion needed to align a specific Lat/Lon to the top (0, 1, 0).
 * This allows us to rotate the Earth so the launch site is directly under the rocket.
 * @param {number} lat - Target Latitude
 * @param {number} lon - Target Longitude
 * @returns {THREE.Quaternion}
 */
export const getRotationForLocation = (lat, lon) => {
    // We want the target (lat, lon) to be at (0, R, 0) (Top of sphere).
    // Standard UV mapping puts (0,0) at (0,0,1) or similar depending on texture.
    // Usually: 
    // Lat 90 (North Pole) is at (0, 1, 0).
    // Our Huelva is at 37N.

    // Simplest approach: Rotate the *World* so the target Lat/Lon aligns with World Up (0,1,0).
    const target = latLonToVector3(lat, lon, 1).normalize();
    const up = new THREE.Vector3(0, 1, 0);
    const quaternion = new THREE.Quaternion().setFromUnitVectors(target, up);
    return quaternion;
};
