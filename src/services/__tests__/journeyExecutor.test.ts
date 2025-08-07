import { executeJourney } from '../../services/journeyExecutor';
import { JourneyRunModel } from '../../models/journey.model';
import { Journey, PatientContext } from '../../types/journey.types';


jest.setTimeout(50000);  


jest.mock('../../models/journey.model', () => ({
  JourneyRunModel: {
    updateOne: jest.fn()
  }
}));

jest.useFakeTimers();
jest.spyOn(global, 'setTimeout').mockImplementation((fn) => {
  fn(); // immediately execute
  return 0 as any;
});


// jest.useFakeTimers();
// jest.spyOn(global, 'setTimeout');

describe('executeJourney', () => {
  const baseJourney: Journey = {
    id: 'j1',
    name: 'Test Journey',
    start_node_id: 'n1',
    nodes: []
  };

  const patientContext: PatientContext = {
    id: 'p1',
    age: 30,
    language: 'en',
    condition: 'hip_replacement'
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should process MESSAGE node and complete', async () => {
    const journey: Journey = {
      ...baseJourney,
      nodes: [
        {
          id: 'n1',
          type: 'MESSAGE',
          message: 'Hello!',
          next_node_id: null
        }
      ]
    };

    await executeJourney(journey, patientContext, 'run1');

    expect(JourneyRunModel.updateOne).toHaveBeenCalledWith(
      { runId: 'run1' },
      expect.objectContaining({
        currentNodeId: null,
        status: 'completed'
      })
    );
  });

  it('should process DELAY node and complete', async () => {
    const journey: Journey = {
      ...baseJourney,
      nodes: [
        {
          id: 'n1',
          type: 'DELAY',
          duration_seconds: 1,
          next_node_id: null
        }
      ]
    };

    const sleepSpy = jest.spyOn(global, 'setTimeout');

    await executeJourney(journey, patientContext, 'run2');

    expect(sleepSpy).toHaveBeenCalled();
    expect(JourneyRunModel.updateOne).toHaveBeenCalledWith(
      { runId: 'run2' },
      expect.objectContaining({
        currentNodeId: null,
        status: 'completed'
      })
    );
  });

  it('should handle CONDITIONAL node with true condition', async () => {
    const journey: Journey = {
      ...baseJourney,
      nodes: [
        {
          id: 'n1',
          type: 'CONDITIONAL',
          condition: {
            field: 'age',
            operator: '>',
            value: 25
          },
          on_true_next_node_id: null,
          on_false_next_node_id: null
        }
      ]
    };

    await executeJourney(journey, patientContext, 'run3');

    expect(JourneyRunModel.updateOne).toHaveBeenCalledWith(
      { runId: 'run3' },
      expect.objectContaining({
        currentNodeId: null,
        status: 'completed'
      })
    );
  });

  it('should handle CONDITIONAL node with false condition', async () => {
    const journey: Journey = {
      ...baseJourney,
      nodes: [
        {
          id: 'n1',
          type: 'CONDITIONAL',
          condition: {
            field: 'age',
            operator: '<',
            value: 10
          },
          on_true_next_node_id: null,
          on_false_next_node_id: null
        }
      ]
    };

    await executeJourney(journey, patientContext, 'run4');

    expect(JourneyRunModel.updateOne).toHaveBeenCalledWith(
      { runId: 'run4' },
      expect.objectContaining({
        currentNodeId: null,
        status: 'completed'
      })
    );
  });

  it('should skip if node is not found', async () => {
    const journey: Journey = {
      ...baseJourney,
      start_node_id: 'n999',
      nodes: []
    };

    await executeJourney(journey, patientContext, 'run5');

    expect(JourneyRunModel.updateOne).not.toHaveBeenCalled();
  });
});
