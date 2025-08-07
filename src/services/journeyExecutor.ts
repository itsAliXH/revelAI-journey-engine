import { JourneyModel, JourneyRunModel } from '../models/journey.model';
import { PatientContext, JourneyNode, Journey } from '../types/journey.types';


const sleep = (sec : number)=> new Promise(res => setTimeout(res, (sec * 1000)))

export const executeJourney = async (journey: Journey, patientContext: PatientContext, runId: string): Promise<void> => {

    let currentNodeId: string | null = journey.start_node_id;

    while(currentNodeId){
        const node = journey.nodes.find(a => a.id === currentNodeId)

        if(!node) 
            break;

        switch(node.type){
            case "MESSAGE": {
                console.log(`Sendig Message to patient ${patientContext.id}: ${node.message}` );
                currentNodeId = node.next_node_id || null;
                break;
            }

            case "DELAY":{
                console.log(`There is delay of ${node.duration_seconds} seconds.` );
                await sleep(node.duration_seconds);
                currentNodeId = node.next_node_id || null;
                break;
            }

            case "CONDITIONAL": {
                const patientField = patientContext[node.condition.field];
                const {operator, value} = node.condition;

                let conditionMet  = false;
                switch(operator){
                    case '<':  conditionMet = patientField < value; break;
                    case '>':  conditionMet = patientField > value; break;
                    case '=':  conditionMet = patientField === value; break;
                    case '!=':  conditionMet = patientField !== value; break; 
                }

                if(conditionMet){
                    currentNodeId = node.on_true_next_node_id || null;
                }
                else{
                    currentNodeId = node.on_false_next_node_id || null;
                }

                break;
            }
        }
        // update JoyrneyRun Model
        await JourneyRunModel.updateOne({runId},
            {
                currentNodeId,
                status: currentNodeId ? 'in_progress' : 'completed'
            }
        )
    }

}


