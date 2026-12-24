import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as helpers from './department-head-filter.mjs';
test('head assignment is based on ID rather than display name', () => { assert.equal(helpers.matchesHeadFilter({headId:'a',head:''},'assigned'),true); assert.equal(helpers.matchesHeadFilter({headId:''},'unassigned'),true); assert.equal(helpers.matchesHeadFilter({headId:'a'},'unassigned'),false); });
