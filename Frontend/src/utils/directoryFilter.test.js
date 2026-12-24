import test from 'node:test';
import assert from 'node:assert/strict';
import { matchesDirectoryFilter } from './directorySearch.js';
test('optional exact directory filters do not merge distinct types',()=>{
  assert.equal(matchesDirectoryFilter('Intern','Intern','All Types'),true);
  assert.equal(matchesDirectoryFilter('Full-time','Intern','All Types'),false);
  assert.equal(matchesDirectoryFilter(undefined,'All Types','All Types'),true);
  assert.equal(matchesDirectoryFilter(undefined,'Intern','All Types'),false);
});

test('asset condition filter includes exact expected condition',()=>{
  assert.equal(matchesDirectoryFilter('Needs Repair','Needs Repair'),true);
  assert.equal(matchesDirectoryFilter('Good','Needs Repair'),false);
  assert.equal(matchesDirectoryFilter('Good','All'),true);
});

test('leave department selection includes only the named department',()=>{
  assert.equal(matchesDirectoryFilter('Engineering','Engineering'),true);
  assert.equal(matchesDirectoryFilter('Engineering Support','Engineering'),false);
  assert.equal(matchesDirectoryFilter('Engineering','All'),true);
});
