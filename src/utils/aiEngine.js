import regression from 'regression';
import { RandomForestRegression } from 'ml-random-forest';

const calculateMAE = (actual, predicted) => {
    let sum = 0;
    actual.forEach((val, i) => sum += Math.abs(val - predicted[i]));
    return (sum / actual.length).toFixed(2);
};

// --- FUNGSI BARU: Menghitung Akurasi (100% - MAPE) ---
const calculateAccuracy = (actual, predicted) => {
    let errorSum = 0;
    let count = 0;
    for (let i = 0; i < actual.length; i++) {
        if (actual[i] !== 0) {
            // Hindari pembagian dengan nol
            errorSum += Math.abs((actual[i] - Math.max(0, predicted[i])) / actual[i]);
            count++;
        }
    }
    if (count === 0) return "0.0%";
    const mape = errorSum / count;
    return Math.max(0, (100 - (mape * 100))).toFixed(1) + "%";
};

const getUniqueValues = (data, column) => {
    const values = data.map(row => row[column]);
    return [...new Set(values)].sort();
};

export const runForecast = (data, mapping, forecastSteps = 3) => {
    let targetCol = null;
    let dateCols = [];
    let featureCols = [];

    for (const [key, config] of Object.entries(mapping)) {
        if (config.role === 'target') targetCol = key;
        if (config.role === 'date') dateCols.push(key);
        if (config.role === 'feature') featureCols.push(key);
    }

    if (!targetCol) return null;

    const featureMeta = {};
    featureCols.forEach(col => {
        const type = mapping[col].type || 'numeric';
        featureMeta[col] = {
            type: type,
            options: type === 'categorical' ? getUniqueValues(data, col) : null
        };
    });

    const X = []; 
    const y = [];
    const pointsLinear = [];

    const featureData = {};
    featureCols.forEach(col => featureData[col] = []);
    const dateLabels = {};
    dateCols.forEach(col => dateLabels[col] = []);

    data.forEach((row, index) => {
        const yVal = parseFloat(row[targetCol]);
        if (!isNaN(yVal)) {
            const features = featureCols.map(col => {
                const val = row[col];
                featureData[col].push(val); 

                if (featureMeta[col].type === 'categorical') {
                    return featureMeta[col].options.indexOf(val);
                }
                return parseFloat(val) || 0;
            });
            
            dateCols.forEach(col => dateLabels[col].push(row[col]));
            X.push(features);
            y.push(yVal);
            pointsLinear.push([index, yVal]);
        }
    });

    const linearModel = regression.linear(pointsLinear);
    const polyModel = regression.polynomial(pointsLinear, { order: 2 });
    const rfOptions = { seed: 42, nEstimators: 20, replacement: true, maxFeatures: 0.8 };
    const rfModel = new RandomForestRegression(rfOptions);
    rfModel.train(X, y);
    
    // Prediksi untuk Data Historis (Untuk hitung error & akurasi)
    const rfPreds = rfModel.predict(X);
    const actuals = pointsLinear.map(p => p[1]);
    const linearPreds = pointsLinear.map(p => linearModel.predict(p[0])[1]);
    const polyPreds = pointsLinear.map(p => polyModel.predict(p[0])[1]);

    const future = [];
    const lastIndex = pointsLinear.length - 1;
    for (let i = 1; i <= forecastSteps; i++) {
        const nextIndex = lastIndex + i;
        future.push({
            index: nextIndex,
            Linear: Math.max(0, linearModel.predict(nextIndex)[1]),
            Polynomial: Math.max(0, polyModel.predict(nextIndex)[1]),
            'Random Forest': 0 
        });
    }

    return {
        targetName: targetCol,
        featureCols: featureCols,
        featureMeta: featureMeta,
        historical: actuals,
        dateCols: dateCols,
        dateLabels: dateLabels,
        seqLabels: pointsLinear.map(p => `Data ${p[0]+1}`),
        featureData: featureData,
        future: future,
        bestModel: 'Random Forest', 
        metrics: {
            Linear: { 
                mae: calculateMAE(actuals, linearPreds), 
                accuracy: calculateAccuracy(actuals, linearPreds) 
            },
            Polynomial: { 
                mae: calculateMAE(actuals, polyPreds), 
                accuracy: calculateAccuracy(actuals, polyPreds) 
            },
            'Random Forest': { 
                mae: calculateMAE(actuals, rfPreds), 
                accuracy: calculateAccuracy(actuals, rfPreds), 
                predictionNext: rfPreds[rfPreds.length-1].toFixed(2) 
            }
        },
        models: { rf: rfModel, linear: linearModel, poly: polyModel }
    };
};