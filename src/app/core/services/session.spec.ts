import { TestBed } from '@angular/core/testing';

import { Session } from './session';

describe('Session', () => {

  let service: Session;

  beforeEach(() => {

    TestBed.configureTestingModule({});

    service = TestBed.inject(Session);

  });

  // =========================
  // SERVICE CREATION
  // =========================

  it('should create service', () => {

    expect(service).toBeTruthy();

  });

});