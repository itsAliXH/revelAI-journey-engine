// import { createJourney, triggerJourney, getJourneyRunStatus } from '../journey.controller';
import { createJourney, triggerJourney, getJourneyRunStatus } from '../journey.controller';
import { JourneyModel, JourneyRunModel } from '../../models/journey.model';
import { executeJourney } from '../../services/journeyExecutor';
import { Request, Response } from 'express';
import { v1 as uuidv1 } from 'uuid';

jest.mock('../../models/journey.model');
jest.mock('../../services/journeyExecutor');
jest.mock('uuid', () => ({
  v1: jest.fn().mockReturnValue('mocked-run-id'),
}));

describe('Journey Controller', () => {
  let req: Partial<Request>;
  let res: Partial<Response>;

  beforeEach(() => {
    req = {};
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
      location: jest.fn().mockReturnThis(),
    };
    jest.clearAllMocks();
  });

  describe('createJourney', () => {
    it('should create a journey and return journeyId', async () => {
      const mockJourney = { id: '123' };
      (JourneyModel.create as jest.Mock).mockResolvedValue(mockJourney);

      req.body = { name: 'Test Journey' };

      await createJourney(req as Request, res as Response);

      expect(JourneyModel.create).toHaveBeenCalledWith({ name: 'Test Journey' });
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({ journeyId: '123' });
    });

    it('should handle error in createJourney', async () => {
      const error = new Error('DB Error');
      (JourneyModel.create as jest.Mock).mockRejectedValue(error);

      req.body = {};

      await createJourney(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Internal server Error',
        error,
      });
    });
  });

  describe('triggerJourney', () => {
    it('should trigger a journey and return runId', async () => {
      const mockJourney = {
        id: 'journey123',
        start_node_id: 'start-node',
        toObject: () => ({ id: 'journey123', start_node_id: 'start-node' }),
      };

      (JourneyModel.findOne as jest.Mock).mockResolvedValue(mockJourney);
      (JourneyRunModel.create as jest.Mock).mockResolvedValue({});
      (executeJourney as jest.Mock).mockReturnValue(undefined);

      req.params = { journeyId: 'journey123' };
      req.body = { patientId: 'patient1' };

      await triggerJourney(req as Request, res as Response);

      expect(JourneyModel.findOne).toHaveBeenCalledWith({ id: 'journey123' });
      expect(JourneyRunModel.create).toHaveBeenCalledWith({
        runId: 'mocked-run-id',
        journeyId: 'journey123',
        patientContext: { patientId: 'patient1' },
        curentNodeId: 'start-node',
        status: 'in_progress',
      });
      expect(executeJourney).toHaveBeenCalledWith(
        { id: 'journey123', start_node_id: 'start-node' },
        { patientId: 'patient1' },
        'mocked-run-id'
      );
      expect(res.status).toHaveBeenCalledWith(202);
      expect(res.location).toHaveBeenCalledWith(`/journeys/runs/mocked-run-id`);
      expect(res.json).toHaveBeenCalledWith({ runId: 'mocked-run-id' });
    });

    it('should return 404 if journey not found', async () => {
      (JourneyModel.findOne as jest.Mock).mockResolvedValue(null);

      req.params = { journeyId: 'invalid' };
      req.body = {};

      await triggerJourney(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: 'Journey not found' });
    });
  });

  describe('getJourneyRunStatus', () => {

    it('should return 404 if run not found', async () => {
      (JourneyRunModel.findOne as jest.Mock).mockResolvedValue(null);

      req.params = { runId: 'invalid' };

      await getJourneyRunStatus(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: 'Run Not found' });
    });
  });
});
