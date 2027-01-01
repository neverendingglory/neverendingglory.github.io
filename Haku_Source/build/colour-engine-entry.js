import {instantiate,TYPE_RGB_8,TYPE_CMYK_8} from 'lcms-wasm';
import wasmBinary from 'lcms-wasm/dist/lcms.wasm';
window.loadColourEngine=async()=>({engine:await instantiate({wasmBinary}),rgb:TYPE_RGB_8,cmyk:TYPE_CMYK_8});
