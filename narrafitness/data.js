// Cuentas y ranking. null los apaga. google:false deja solo correo y contraseña.
const ACC={google:true};
/* ===== Todo lo que se edita está aquí ===== */
// Redes: pon el link y aparece solo al final de la página
const SOCIAL={Instagram:'',TikTok:'',YouTube:''};
// Videos: {t:'título', src:'videos/push.mp4', cover:'videos/push.jpg', r:'push'}. La sección aparece sola con el primero.
const VIDEOS=[
 {t:'Un día de PUSH de verdad',src:'videos/push-1.mp4',cover:'videos/push-1.jpg',r:'push'}];
// Músculos: 1 pecho alto,2 pecho,3 hombro enfrente,4 hombro lado,5 hombro atrás,6 tríceps,7 bíceps,8 antebrazo,9 trapecio,10 dorsales,11 espalda baja,12 abdomen,13 glúteo,14 cuádriceps,15 femoral,16 pantorrilla
const MU={
 pecho:['Pecho',[2,1],'Empuja el brazo hacia el frente. La parte de arriba se trabaja con la banca inclinada.',0],
 hombro:['Hombro',[4,3],'La parte de lado es la que te hace ver más ancho.',0],
 biceps:['Bíceps',[7],'Dobla el codo y gira la palma hacia arriba.',0],
 antebrazo:['Antebrazo',[8],'Es tu agarre en casi todo lo que cargas.',0],
 abdomen:['Abdomen',[12],'Crece con peso y repeticiones, igual que los demás.',0],
 cuadriceps:['Cuádriceps',[14],'El frente de la pierna, el que estira la rodilla.',0],
 espalda:['Espalda',[10],'Los dorsales jalan el brazo hacia abajo y hacia atrás.',1],
 trapecio:['Trapecio',[9],'Va del cuello a media espalda. No es solo encoger hombros.',1],
 hombroatras:['Hombro de atrás',[5],'El que casi todos olvidan.',1],
 triceps:['Tríceps',[6],'Ocupa más espacio en tu brazo que el bíceps.',1],
 lumbar:['Espalda baja',[11],'Mantiene firme la espalda cuando cargas.',1],
 gluteo:['Glúteos',[13],'Empujan la cadera hacia el frente.',1],
 femoral:['Femorales',[15],'La parte de atrás de la pierna. Doblan la rodilla.',1],
 pantorrilla:['Pantorrillas',[16],'Baja completo en cada repetición.',1]};
// Equipo: maq = máquina o polea, pesas = barra o mancuernas, casa = sin equipo
// Ejercicio: [nombre, repeticiones, [pasos], error común, [principales], [ayudan], equipo, cómo ajustar el peso]
const EX={
 inclinado:['Press inclinado con mancuernas','8 a 12',['Pon la banca a unos 30 grados y los pies firmes.','Baja las mancuernas lento a los lados del pecho.','Empuja hacia arriba y júntalas un poco sin chocarlas.'],'Poner la banca muy parada: se vuelve un ejercicio de hombro.',[1],[2,3,6],'pesas'],
 plano:['Press de banca','6 a 10',['Acuéstate con los ojos debajo de la barra.','Junta los omóplatos y baja la barra a medio pecho.','Empuja hasta estirar los brazos.'],'Rebotar la barra en el pecho. Pide que alguien te cuide si vas pesado.',[2,1],[3,6],'pesas'],
 pressmaq:['Press de pecho en máquina','8 a 12',['Ajusta el asiento: las manijas van a la altura de medio pecho.','Pega la espalda y empuja al frente.','Regresa lento, sin que las placas choquen.'],'Despegar los hombros del respaldo al empujar.',[2],[3,6],'maq'],
 pecdeck:['Aperturas en máquina','10 a 15',['Sube el asiento hasta que las manos queden a la altura del pecho.','Junta los brazos como si abrazaras un árbol.','Abre lento hasta sentir que estira.'],'Abrir de más y cargar el hombro.',[2],[3],'maq'],
 cruce:['Cruce en polea','10 a 15',['Pon las poleas arriba de los hombros y da un paso al frente.','Junta las manos frente al pecho.','Aprieta un segundo y abre lento.'],'Doblar y estirar los codos: déjalos casi fijos.',[2,1],[3],'maq'],
 lagartijas:['Lagartijas','8 a 20',['Manos un poco más abiertas que los hombros.','Baja con el cuerpo recto, de la cabeza a los talones.','Empuja el piso hasta estirar los brazos.'],'Dejar caer la cadera. Si no salen, apoya las manos en una banca.',[2],[3,6,12],'casa'],
 militar:['Press de hombro con mancuernas','8 a 12',['Respaldo casi recto y pies firmes.','Empieza con las mancuernas a la altura de las orejas.','Empuja hacia arriba sin despegar la espalda.'],'Arquear la espalda. Si pasa, baja el peso.',[3],[4,6],'pesas'],
 hombromaq:['Press de hombro en máquina','8 a 12',['Ajusta el asiento: las manijas empiezan a la altura de los hombros.','Empuja hacia arriba hasta casi estirar los codos.','Baja lento hasta donde empezaste.'],'Subir los hombros a las orejas.',[3],[4,6],'maq'],
 lateral:['Elevaciones laterales','12 a 20',['Mancuernas a los lados, codos un poco doblados.','Sube con los codos hasta la altura del hombro.','Baja en unos dos segundos.'],'Balancear el cuerpo para subir más peso.',[4],[3],'pesas'],
 lateralp:['Elevación lateral en polea','12 a 20',['Polea abajo. Toma la manija con la mano más lejana.','Sube el brazo de lado hasta la altura del hombro.','Baja lento. Termina un lado y cambia.'],'Pararte muy cerca: abajo se pierde la tensión.',[4],[3],'maq'],
 pajaros:['Pájaros con mancuernas','12 a 20',['Inclínate con la espalda recta y las rodillas flojas.','Abre los brazos hacia los lados.','Aprieta atrás y baja lento.'],'Usar mucho peso y jalar con la espalda.',[5],[9],'pesas'],
 facepull:['Face pull','12 a 20',['Pon la polea a la altura de la cara, con cuerda.','Jala hacia la cara y abre las manos.','Termina con los codos altos y regresa lento.'],'Jalar hacia el pecho en lugar de la cara.',[5,9],[4],'maq'],
 encoge:['Encogimientos con mancuernas','10 a 15',['Brazos estirados a los lados.','Sube los hombros derecho hacia las orejas.','Aguanta un segundo y baja.'],'Girar los hombros en círculos.',[9],[8],'pesas'],
 jalon:['Jalón al pecho','8 a 12',['Ajusta el rodillo para que no se levanten tus piernas.','Agarra un poco más abierto que los hombros.','Baja la barra a la parte alta del pecho con los codos.'],'Aventarte hacia atrás para bajarla.',[10],[7,5],'maq'],
 dominadas:['Dominadas','4 a 10',['Cuélgate con las manos un poco más abiertas que los hombros.','Sube llevando los codos a las costillas.','Baja completo y con control.'],'Hacer medias repeticiones. Si no salen, usa la máquina asistida o una liga.',[10],[7,9],'pesas'],
 remo:['Remo con el pecho apoyado','8 a 12',['Banca a unos 45 grados, pecho pegado.','Jala los codos hacia atrás.','Aprieta la espalda y baja hasta estirar.'],'Despegar el pecho de la banca.',[10,9],[5,7],'pesas'],
 remop:['Remo en polea sentado','8 a 12',['Pies en la plataforma y rodillas un poco dobladas.','Jala la manija hacia el ombligo.','Deja que los brazos se estiren al regresar.'],'Remar con la cintura, meciéndote.',[10],[9,7,5],'maq'],
 remob:['Remo inclinado con mancuernas','8 a 12',['Inclínate con la espalda recta.','Lleva los codos hacia la cadera.','Baja lento. En casa sirve una mochila con peso.'],'Redondear la espalda.',[10],[9,5,7],'pesas'],
 hiper:['Extensión de espalda','10 a 15',['La orilla del cojín va justo debajo de la cadera.','Baja doblando la cadera con la espalda firme.','Sube hasta quedar recto.'],'Pasarte de recto y arquear la espalda arriba.',[11,13],[15],'maq'],
 curlbarra:['Curl con barra','8 a 12',['Manos al ancho de los hombros, palmas arriba.','Sube la barra sin mover los codos.','Baja en dos o tres segundos.'],'Echar la espalda hacia atrás para ayudarte.',[7],[8],'pesas'],
 curlinc:['Curl inclinado con mancuernas','10 a 12',['Recuéstate con los brazos colgando.','Sube sin adelantar los codos.','Baja completo, hasta estirar.'],'Quedarte a la mitad: abajo es donde más trabaja.',[7],[8],'pesas'],
 martillo:['Curl martillo','10 a 12',['Palmas viéndose y pulgares arriba.','Sube con la muñeca firme.','Baja lento a los lados.'],'Balancear las mancuernas.',[7,8],[],'pesas'],
 curlpolea:['Curl en polea','10 a 15',['Polea abajo con barra recta.','Pega los codos y sube la barra.','Baja sin que las placas descansen.'],'Dejar que los codos se vayan al frente.',[7],[8],'maq'],
 triarriba:['Tríceps por encima de la cabeza','10 a 15',['Toma una mancuerna con las dos manos.','Bájala detrás de la cabeza hasta estirar.','Sube apuntando los codos al frente.'],'Abrir mucho los codos.',[6],[],'pesas'],
 tripolea:['Tríceps en polea','10 a 15',['Polea arriba, codos pegados al cuerpo.','Empuja hacia abajo hasta estirar.','Sube hasta que los antebrazos pasen la horizontal.'],'Empujar con el peso del cuerpo.',[6],[],'maq'],
 fondos:['Fondos en paralelas','6 a 12',['Sube con los brazos estirados.','Baja hasta que el codo quede a unos 90 grados.','Empuja hasta estirar otra vez.'],'Bajar de más si te molesta el hombro.',[6,2],[3],'pesas'],
 caminata:['Caminata con mancuernas','30 a 40 s',['Carga pesado, brazos a los lados.','Camina derecho con pasos cortos.','Aprieta fuerte todo el camino.'],'Encorvarte cuando te cansas.',[8,9],[12],'pesas'],
 crunch:['Crunch en polea','10 a 15',['Arrodíllate con la cuerda junto a la cabeza.','Enrolla la espalda y lleva los codos a las piernas.','Sube lento sin mover la cadera.'],'Sentarte hacia atrás en lugar de enrollarte.',[12],[],'maq'],
 piernas:['Elevación de piernas','8 a 15',['Cuélgate sin mecerte.','Sube las piernas y enrolla la cadera.','Baja lento. Más fácil: dobla las rodillas.'],'Columpiarte para subir.',[12],[14,8],'pesas'],
 plancha:['Plancha','30 a 60 s',['Codos debajo de los hombros.','Aprieta abdomen y glúteos.','Respira y mantén el cuerpo en línea.'],'Subir o dejar caer la cadera.',[12],[11],'casa'],
 sentadilla:['Sentadilla con barra','6 a 10',['Barra sobre los trapecios, no en el cuello.','Baja con el pecho arriba y los pies completos en el piso.','Sube empujando el piso.'],'Levantar los talones o redondear la espalda.',[14,13],[11,15],'pesas'],
 goblet:['Sentadilla con mancuerna','8 a 15',['Pega la mancuerna al pecho.','Baja entre tus rodillas.','Sube sin que las rodillas se metan.'],'Alejar la mancuerna del cuerpo.',[14,13],[12],'pesas'],
 libre:['Sentadilla sin peso','12 a 25',['Pies al ancho de los hombros.','Baja como si te sentaras en una silla.','Sube completo.'],'Meter las rodillas. Deben ir hacia donde apuntan los pies.',[14,13],[],'casa'],
 prensa:['Prensa de pierna','10 a 15',['Pies al ancho de los hombros, a media plataforma.','Baja hasta donde la cadera siga pegada.','Empuja sin trabar las rodillas.'],'Bajar tanto que la cadera se despega del asiento.',[14],[13],'maq'],
 extension:['Extensión de pierna','12 a 15',['La rodilla va alineada con el eje de la máquina.','Estira hasta arriba y aprieta un segundo.','Baja lento.'],'Aventar el peso con impulso.',[14],[],'maq'],
 femoral:['Curl femoral sentado','10 a 15',['Rodilla alineada con el eje y cojín firme en los muslos.','Dobla llevando los talones hacia atrás.','Regresa lento hasta estirar.'],'Levantar los muslos del asiento.',[15],[16],'maq'],
 abductora:['Abductora','12 a 20',['Rodillas contra los cojines.','Abre las piernas y aguanta un segundo.','Cierra lento.'],'Rebotar de un lado al otro.',[13],[],'maq'],
 rumano:['Peso muerto rumano','8 a 12',['Barra pegada a las piernas, rodillas flojas.','Empuja la cadera hacia atrás hasta sentir los femorales.','Sube apretando los glúteos.'],'Redondear la espalda o convertirlo en sentadilla.',[15,13],[11],'pesas'],
 hipthrust:['Hip thrust','8 a 12',['Apoya la espalda alta en la banca. Usa una almohadilla.','Sube la cadera hasta quedar plano.','Aprieta arriba un segundo.'],'Arquear la espalda baja arriba.',[13],[15],'pesas'],
 puente:['Puente de glúteo','12 a 20',['Acostado, talones cerca de la cadera.','Sube la cadera empujando con los talones.','Aprieta arriba y baja lento.'],'Empujar con la espalda en vez del glúteo.',[13],[15],'casa'],
 bulgara:['Sentadilla búlgara','8 a 12',['Pie de atrás sobre la banca.','Baja derecho, con el peso en la pierna de enfrente.','Haz todas y cambia de lado.'],'Poner el pie de enfrente muy cerca.',[14,13],[15],'pesas'],
 desplante:['Desplantes','10 a 15',['Da un paso largo.','Baja hasta que la rodilla de atrás casi toque el piso.','Empuja y cambia de pierna. Con o sin peso.'],'Dar pasos muy cortos.',[14,13],[15],'pesas'],
 pantorrilla:['Pantorrilla de pie en máquina','10 a 15',['Puntas en el escalón, talones al aire.','Baja el talón hasta que estire.','Sube lo más alto que puedas.'],'Rebotar abajo.',[16],[],'maq'],
 pantsent:['Pantorrilla sentado','12 a 20',['Cojín sobre los muslos, cerca de la rodilla.','Baja los talones completos.','Sube y aguanta un segundo.'],'Hacer medias repeticiones rápidas.',[16],[],'maq'],
 pantcasa:['Pantorrilla en casa','15 a 25',['De pie, cerca de una pared por si pierdes equilibrio.','Sube a las puntas y aguanta un segundo.','Baja lento. En un escalón es mejor.'],'Hacerlas muy rápido.',[16],[],'casa']};
// Desde dónde se ve mejor: 0 de frente, 1 de espalda, 2 de lado
const SIDE={remo:2,remop:3,hiper:2,rumano:2,plancha:2,lagartijas:2,prensa:2,extension:2,femoral:2,hipthrust:2,puente:2,crunch:2,bulgara:2,triarriba:3,facepull:3,jalon:1,dominadas:1,remob:2,pajaros:1,encoge:1,pantorrilla:1,pantcasa:1,tripolea:2,fondos:2,sentadilla:2,abductora:0};
const YAW=[-.6,Math.PI-.55,-1.05,-2.2];
// Máquinas: [nombre, para qué sirve, [cómo ajustarla], [ejercicios]]
const MA=[
 ['Polea alta para jalón','Para la espalda, si todavía no haces dominadas.',['Sube o baja el rodillo hasta que tus muslos queden firmes.','Mete el pasador en el peso que quieras.','Agarra la barra de pie y siéntate con ella.'],['jalon']],
 ['Poleas cruzadas','La más completa: pecho, hombro, brazo y abdomen.',['Jala el seguro y mueve la polea a la altura que necesites.','Cambia la manija, la barra o la cuerda con el gancho.','Empieza ligero: el cable pesa distinto en cada gimnasio.'],['cruce','lateralp','facepull','curlpolea','tripolea','crunch']],
 ['Remo sentado','Para el grosor de la espalda.',['Pies en la plataforma, rodillas un poco dobladas.','Toma la manija y estírate antes de empezar.','Al terminar, regrésala doblando las piernas.'],['remop']],
 ['Press de pecho','Un press de banca más fácil de controlar.',['Asiento: las manijas a la altura de medio pecho.','Respaldo: que las manos empiecen junto al pecho.','Algunas tienen un pedal para acercar las manijas.'],['pressmaq']],
 ['Aperturas de pecho','Pecho sin usar tanto el tríceps. También se llama pec deck.',['Asiento: manos a la altura del pecho.','Ajusta los brazos para que no abran de más.','En muchas también haces hombro de atrás, sentado al revés.'],['pecdeck']],
 ['Press de hombro','Para el hombro sin cuidar el equilibrio.',['Asiento: las manijas a la altura de los hombros.','Pega toda la espalda al respaldo.','El agarre con las palmas viéndose suele ser más cómodo.'],['hombromaq']],
 ['Prensa de pierna','Pierna pesada con la espalda apoyada.',['Pon los discos iguales de cada lado.','Empuja y quita los seguros con las manijas.','Al terminar, vuelve a poner los seguros antes de soltar.'],['prensa']],
 ['Extensión de pierna','Solo el cuádriceps.',['Respaldo: la rodilla queda alineada con el eje.','El rodillo va justo arriba del pie.','Agarra las manijas para no levantarte.'],['extension']],
 ['Curl femoral','La parte de atrás de la pierna.',['Respaldo: la rodilla queda alineada con el eje.','Baja el cojín hasta que sujete los muslos.','El rodillo va detrás del tobillo.'],['femoral']],
 ['Abductora','La parte de lado del glúteo.',['Empieza con los cojines cerrados.','Siéntate hasta atrás.','Inclinarte un poco al frente también se vale.'],['abductora']],
 ['Pantorrilla de pie','Pantorrilla pesada.',['Los cojines quedan a la altura de tus hombros con las rodillas dobladas.','Sube solo las puntas al escalón.','Párate con las piernas, no con la espalda.'],['pantorrilla']],
 ['Pantorrilla sentado','La parte profunda de la pantorrilla.',['Cojín sobre los muslos, cerca de la rodilla.','Sube los talones para quitar el seguro.','Pon el seguro antes de levantarte.'],['pantsent']],
 ['Banco de extensión','Espalda baja, glúteo y femoral.',['El cojín va justo debajo de la cadera.','Talones firmes contra el rodillo.','Empieza sin peso.'],['hiper']]];
const RU={
 push:['Pecho, hombro y tríceps','También le dicen día de push',['inclinado','cruce','militar','lateral','triarriba','tripolea']],
 pull:['Espalda y bíceps','También le dicen día de pull',['jalon','remo','remop','facepull','curlinc','martillo']],
 pierna:['Pierna y glúteo','Cuádriceps, femoral, glúteo y pantorrilla',['sentadilla','rumano','prensa','femoral','extension','pantorrilla']],
 completo:['Todo el cuerpo','Un poco de cada músculo',['sentadilla','pressmaq','jalon','rumano','lateral','crunch']],
 hombro:['Hombro','De frente, de lado y de atrás',['militar','lateral','pajaros','lateralp','facepull','encoge']],
 brazo:['Brazo','Bíceps, tríceps y antebrazo',['curlbarra','triarriba','curlinc','tripolea','martillo','caminata']],
 maquinas:['Máquinas, día 1','La más fácil para empezar',['pressmaq','jalon','prensa','hombromaq','femoral','remop']],
 maquinas2:['Máquinas, día 2','Para alternar con el día 1',['extension','pecdeck','remop','abductora','tripolea','crunch']],
 casa:['En casa','Sin equipo',['libre','lagartijas','puente','plancha','pantcasa']]};
const PLAN={2:['completo','completo'],3:['push','pull','pierna'],4:['push','pierna','pull','completo'],5:['push','pull','pierna','hombro','brazo'],6:['push','pull','pierna','push','pull','pierna']};
