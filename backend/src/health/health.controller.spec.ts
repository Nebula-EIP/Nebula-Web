import { Test, TestingModule } from '@nestjs/testing';
import { HealthController } from './health.controller';
import { HealthService } from './health.service';

describe('HealthController', () => {
  let healthController: HealthController;

  beforeEach(async () => {
    const testingModule: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [HealthService],
    }).compile();

    healthController = testingModule.get<HealthController>(HealthController);
  });

  describe('health', () => {
    it('should return an ok status', () => {
      expect(healthController.getHealth()).toEqual({ status: 'ok' });
    });
  });
});
