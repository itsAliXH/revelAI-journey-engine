import { Request, Response } from 'express';
import { JourneyModel, JourneyRunModel } from '../models/journey.model';
import { PatientContext } from '../types/journey.types';
import { v1 as uuidv1} from 'uuid';
import { executeJourney } from '../services/journeyExecutor';

// POST /journeys
export const createJourney = async (req: Request, res: Response) => {
   try{
        const journey = await JourneyModel.create(req.body);
        return res.status(201).json({journeyId: journey.id})
   }
   catch(err){
    return res.status(500).json({message: 'Internal server Error', error: err})
   }
}

export const triggerJourney = async (req: Request, res: Response) => {
    try {
        const { journeyId } = req.params;
        const patientContext : PatientContext  = req.body;
        const journey = await JourneyModel.findOne({id: journeyId});
        if(!journey){
            return res.status(404).json({message: 'Journey not found'})
        }
        const curentNodeId =  journey.start_node_id;
        const runId  = uuidv1();
        const status = 'in_progress';

        await JourneyRunModel.create({
            runId,
            journeyId,
            patientContext,
            curentNodeId,
            status
        })
        // Start the journey executor
        executeJourney(journey.toObject() as any, patientContext, runId);
        return res.status(202).location(`/journeys/runs/${runId}`).json({runId})

    }
    catch(err){
        return res.status(500).json({message: 'internal Server Error', error: err})
    }

}

export const getJourneyRunStatus = async (req: Request, res: Response) => {
    try{
        const run = await JourneyRunModel.findOne({runId : req.params.runId})
        if(!run){
            return res.status(404).json({message: "Run Not found"})
        }
        return res.status(200).json({run})
    }
    catch(err){
        console.log("Error in getJourneyRunStatus ");
        return res.status(500).json({message: "Internal Server Error.. ", Error: err})
    }

}

