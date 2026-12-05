export interface Earthquake {
    id: string;
    magnitude: number | null;
    magType: string | null;
    place: string;
    time: number;      // epoch ms
    updated: number;
    depthKm: number;
    lat: number;
    lon: number;
    url: string;
    status: string;
    tsunami: boolean;
    felt: number | null;
}
export interface Feed {
    generated: number;
    features: Earthquake[];
}
export interface RawFeed {
    type: "FeatureCollection",
    metadata: {
        generated: number,
        url: string,
        title: string,
        api: string,
        count: number,
        status: number
    },
    bbox: [
        number, // minimum longitude
        number, // minimum latitude
        number, // minimum depth
        number, // maximum longitude
        number, // maximum latitude
        number  // maximum depth
    ],
    features: RawEarthquake[]
}

export interface RawEarthquake {
    type: "Feature",
    properties: {
        mag: number | null,
        place: string | null,
        time: number,
        updated: number,
        tz: number,
        url: string,
        detail: string,
        felt: number,
        cdi: number,
        mmi: number,
        alert: string,
        status: string,
        tsunami: number,
        sig: number,
        net: string,
        code: string,
        ids: string,
        sources: string,
        types: string,
        nst: number,
        dmin: number,
        rms: number,
        gap: number,
        magType: string,
        type: string
    },
    geometry: {
        type: "Point",
        coordinates: [
            number, // longitude
            number, // latitude
            number  // depth
        ]
    },
    id: string
}