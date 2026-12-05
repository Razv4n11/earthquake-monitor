/// <reference types="node" />

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import transform from './transform.ts';
import type { RawFeed } from './types';

const rawFeed = JSON.parse(
    readFileSync(new URL('../fixtures/sample-feed.json', import.meta.url), 'utf8')
) as RawFeed;

test('transforms the fixture with the expected event count', () => {
    const feed = transform(rawFeed);

    assert.equal(feed.features.length, rawFeed.metadata.count);
});

test('transforms a spot-checked event with the correct coordinates', () => {
    const feed = transform(rawFeed);
    const earthquake = feed.features.find((feature) => feature.id === 'pr71540803');

    assert.deepEqual(
        { depthKm: earthquake?.depthKm, lat: earthquake?.lat, lon: earthquake?.lon },
        { depthKm: 11.14, lat: 17.8753333333333, lon: -66.6446666666667 }
    );
});

test('does not throw when an event has a null magnitude', () => {
    const rawFeedWithNullMagnitude = structuredClone(rawFeed);
    rawFeedWithNullMagnitude.features[0].properties.mag = null;

    assert.doesNotThrow(() => transform(rawFeedWithNullMagnitude));
});

test('uses a fallback place when the feed place is missing', () => {
    const rawFeedWithMissingPlace = structuredClone(rawFeed);
    rawFeedWithMissingPlace.features[0].properties.place = null;

    assert.equal(transform(rawFeedWithMissingPlace).features[0].place, 'Unknown location');
});

test('converts the USGS tsunami flag to a boolean', () => {
    const rawFeedWithTsunami = structuredClone(rawFeed);
    rawFeedWithTsunami.features[0].properties.tsunami = 1;
    rawFeedWithTsunami.features[1].properties.tsunami = 0;
    const events = transform(rawFeedWithTsunami).features;

    assert.equal(events[0].tsunami, true);
    assert.equal(events[1].tsunami, false);
});