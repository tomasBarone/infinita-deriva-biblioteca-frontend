import imgClasicismo from '../assets/Clasicismo/images3.jpg';
import imgMedieval from '../assets/Medieval/arteMedieval.jpg';
import imgRenacimiento from '../assets/Renacimiento/renacimiento4.jpg';
import imgBarroco from '../assets/Barroco/barroco4.jpg';
import imgNeoClasicismo from '../assets/Neoclasicismo/neoclasicismo2.jpg';
import imgRomanticismo from '../assets/Romanticismo/romanticismo5.jpg';
import imgRealismo from '../assets/Realismo y Naturalismo/r6.jpg';
import imgModernismo from '../assets/Modernismo/modern.jpg';
import imgVanguardismo from '../assets/Vanguardismo/images.jpg';
import imgPosmodernidad from '../assets/Siglo XX y Posmodernidad/posmodernidad4.jpg';
import imgDefault from '../assets/lecturas.jpg';


const normalizarClave = (texto = '') =>
  texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();

const MAPA_CORRIENTES = {
  clasicismo: imgClasicismo,
  'literatura medieval': imgMedieval,
  renacimiento: imgRenacimiento,
  barroco: imgBarroco,
  neoclasicismo: imgNeoClasicismo,
  romanticismo: imgRomanticismo,
  'realismo y naturalismo': imgRealismo,
  modernismo: imgModernismo,
  vanguardismo: imgVanguardismo,
  'siglo xx y posmodernidad': imgPosmodernidad,
};

export const obtenerImagenCorriente = (nombreCorriente) => {
  const clave = normalizarClave(nombreCorriente);
  return MAPA_CORRIENTES[clave] || imgDefault;
};