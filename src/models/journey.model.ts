import mongoose from 'mongoose';

const  NodeSchema = new mongoose.Schema({
    id: String,
    type: String,
    message: String,
    next_node_id: String,
    duration_seconds: Number,
    condition: {
        field: String,
        operator: String,
        value: mongoose.Schema.Types.Mixed,
      },
      on_true_next_node_id: String,
      on_false_next_node_id: String
}) 

const JourneySchema = new mongoose.Schema({
    id: String,
    name: String,
    start_node_id: String,
    nodes: [NodeSchema],
})

export const JourneyModel = mongoose.model('Journey', JourneySchema);

const JourneyRunScema = new mongoose.Schema({
    runID: String,
    journeyId: String,
    patientContext: Object,
    curentNodeId: String,
    status: String,
})

export const JourneyRunModel = mongoose.model('JourneyRun', JourneyRunScema)