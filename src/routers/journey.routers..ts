import {Router} from "express";

import {
    createJourney,
    triggerJourney,
    getJourneyRunStatus
} from '../contollers/journey.controller'

const router = Router();

router.post('/', createJourney);
router.post('/:journeyId/trigger', triggerJourney);
router.post('/runs/:runId', getJourneyRunStatus);

export default router;
