import appsAndPages from './apps-and-pages'
import charts from './charts'
import dashboard from './dashboard'
import forms from './forms'
import others from './others'
import uiElements from './ui-elements'

//Leyva App
import catalagos from './leyva/catalagos'
import contabilidad from './leyva/contabilidad'

export default [...dashboard, ...contabilidad, ...catalagos, ...appsAndPages, ...uiElements, ...forms, ...charts, ...others]
