import test from 'node:test';
import assert from 'node:assert/strict';
import { matchesDirectoryFilter } from './directorySearch.js';
test('optional exact directory filters do not merge distinct types',()=>{
  assert.equal(matchesDirectoryFilter('Intern','Intern','All Types'),true);
  assert.equal(matchesDirectoryFilter('Full-time','Intern','All Types'),false);
  assert.equal(matchesDirectoryFilter(undefined,'All Types','All Types'),true);
  assert.equal(matchesDirectoryFilter(undefined,'Intern','All Types'),false);
});
