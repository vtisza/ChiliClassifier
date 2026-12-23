import loadImage from 'blueimp-load-image';
import * as ort from 'onnxruntime-web';
import ndarray from 'ndarray';
import ops from 'ndarray-ops';
import resnet from '../chili-resnet18.onnx';

ort.env.wasm.wasmPaths = `${import.meta.env.BASE_URL}ort/`;

export const getBreed = className => className.split('_').map(p => {
    return p.charAt(0).toUpperCase() + p.slice(1);
}).join(' ');

export const getBreedImg = className => {
    const breed = className.split('_').map(p => {
        return p.charAt(0) + p.slice(1);
    }).join('_');
    return `${import.meta.env.BASE_URL}images/${breed}.jpg`;
};

async function warmupModel(session) {
    const dims = [1, 3, 224, 224];
    const size = dims.reduce((a, b) => a * b);
    const warmupTensor = new ort.Tensor('float32', new Float32Array(size), dims);
    for (let i = 0; i < size; i++) {
        warmupTensor.data[i] = Math.random() * 2.0 - 1.0; // random value [-1.0, 1.0)
    }
    const inputName = session.inputNames[0];
    await session.run({ [inputName]: warmupTensor });
}

export async function loadModel() {
    const session = await ort.InferenceSession.create(resnet, {
        executionProviders: ['wasm'],
    });
    await warmupModel(session);
    return session;
}

async function _runModel(session, input, setOutputMap) {
    const { width, height } = input;
    const data = preprocess(input);
    const inputTensor = new ort.Tensor('float32', data, [1, 3, width, height]);
    const inputName = session.inputNames[0];
    const outputMap = await session.run({ [inputName]: inputTensor });
    setOutputMap(outputMap);
}

export function runModel(session, input, setOutputMap) {
    setTimeout(() => _runModel(session, input, setOutputMap), 10);
}

// borrowed from onnx.js example: https://github.com/microsoft/onnxjs/blob/4085b7e61804d093e36af6a456d8c14c329f0a0a/examples/browser/resnet50/index.js#L29
const preprocess = input => {
    const { data, width, height } = input;

    // data processing
    const dataTensor = ndarray(new Float32Array(data), [width, height, 4]);
    const dataProcessedTensor = ndarray(new Float32Array(width * height * 3), [1, 3, width, height]);
    ops.assign(dataProcessedTensor.pick(0, 0, null, null), dataTensor.pick(null, null, 0));
    ops.assign(dataProcessedTensor.pick(0, 1, null, null), dataTensor.pick(null, null, 1));
    ops.assign(dataProcessedTensor.pick(0, 2, null, null), dataTensor.pick(null, null, 2));
    ops.divseq(dataProcessedTensor, 255);
    ops.subseq(dataProcessedTensor.pick(0, 0, null, null), 0.485);
    ops.subseq(dataProcessedTensor.pick(0, 1, null, null), 0.456);
    ops.subseq(dataProcessedTensor.pick(0, 2, null, null), 0.406);
    ops.divseq(dataProcessedTensor.pick(0, 0, null, null), 0.229);
    ops.divseq(dataProcessedTensor.pick(0, 1, null, null), 0.224);
    ops.divseq(dataProcessedTensor.pick(0, 2, null, null), 0.225);

    return dataProcessedTensor.data;
};

const wait = ms => new Promise(res => {
    globalThis.setTimeout(() => res(), ms);
});

const imgConfig = {
    maxWidth: 224,
    maxHeight: 224,
    cover: true,
    crop: true,
    canvas: true,
    crossOrigin: 'Anonymous',
    orientation: true,
};

const getImage = url => new Promise(res => {
    loadImage(url, img => res(img), imgConfig);
});

export const fetchImage = async (url, canvas, setData) => {
    if (!canvas || !canvas.current) return;
    const img = await getImage(url);
    if (img.type === 'error') throw new Error('could not load image');
    const ctx = canvas.current.getContext('2d');
    ctx.drawImage(img, 0, 0);
    await wait(1);
    const data = ctx.getImageData(0, 0, canvas.current.width, canvas.current.height);
    setData(data);
};
