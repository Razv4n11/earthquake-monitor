import type { Feed, Earthquake, RawFeed, RawEarthquake } from './types';

export default function transformFeed(rawFeed: RawFeed): Feed {
    return {
        generated: rawFeed.metadata.generated,
        features: rawFeed.features.map((feature) => transformEarthquake(feature))
    };
}

function transformEarthquake(rawEarthquake: RawEarthquake): Earthquake {
    const earthquakeProperties = rawEarthquake.properties;
    const earthquakeGeometry = rawEarthquake.geometry;
    
    return {
        id: rawEarthquake.id,
        magnitude: earthquakeProperties.mag,
        magType: earthquakeProperties.magType,
        place: earthquakeProperties.place || 'Unknown location',
        time: earthquakeProperties.time,
        updated: earthquakeProperties.updated,
        depthKm: earthquakeGeometry.coordinates[2],
        lat: earthquakeGeometry.coordinates[1],
        lon: earthquakeGeometry.coordinates[0],
        url: earthquakeProperties.url,
        status: earthquakeProperties.status,
        tsunami: earthquakeProperties.tsunami === 1,
        felt: earthquakeProperties.felt
    };
}