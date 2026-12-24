import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as helpers from './attendance-departments.mjs';
test('lists actual departments including custom plant names in natural order', () => assert.deepEqual(helpers.attendanceDepartments([{department:'Plant 10'},{department:'Plant 2'},{department:'Plant 2'},{department:null}]), ['Plant 2','Plant 10']));
