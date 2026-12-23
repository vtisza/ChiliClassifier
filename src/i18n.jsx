import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';

export const DEFAULT_LANGUAGE = 'en';
const STORAGE_KEY = 'chili-classifier-language';
const URL_PARAM = 'lang';

export const LANGUAGES = [
    { code: 'en', label: 'English', shortLabel: 'EN' },
    { code: 'hu', label: 'Magyar', shortLabel: 'HU' },
    { code: 'es', label: 'Español', shortLabel: 'ES' },
    { code: 'fr', label: 'Français', shortLabel: 'FR' },
    { code: 'de', label: 'Deutsch', shortLabel: 'DE' },
    { code: 'zh', label: '中文', shortLabel: 'ZH' },
];

const SUPPORTED_CODES = new Set(LANGUAGES.map(l => l.code));

export const TRANSLATIONS = {
    en: {
        'doc.title': 'Deep Chili Classifier',
        'app.title': 'Chili Pepper Classifier',
        'app.subtitle': 'Visual identification for {count} pepper cultivars',
        'app.badgeOnDevice': '100% On-Device',
        'app.languageLabel': 'Language',
        'hero.title': 'Identify your chili pepper in seconds.',
        'hero.bodyBefore': 'Upload or snap a photo of a chili pepper to get instant top-5 predictions across ',
        'hero.bodyStrong': '{count} varieties',
        'hero.bodyAfter': ' — powered by a ResNet-18 model running completely inside your browser.',
        'explorer.accordionTitle': 'Browse all {count} supported chili varieties',
        'explorer.searchPlaceholder': 'Search {count} chili varieties...',
        'explorer.clearSearch': 'Clear search',
        'explorer.showing': 'Showing {shown} of {total}',
        'explorer.noMatch': 'No chili varieties match “{query}”.',
        'explorer.tryPhoto': 'Try classifying this photo',
        'faq.heading': 'Frequently Asked Questions',
        'faq.q1': 'How do I use this?',
        'faq.a1': 'First load the model, then tap the dropzone to take or choose a photo, drag and drop an image file onto it, paste an image from your clipboard, or click one of the sample peppers. Note that {count} different chili types are supported — if your image shows a different variety, the prediction will not be accurate.',
        'faq.q2': 'What chili types does the classifier know?',
        'faq.a2': 'The dataset for this classifier was collected from web search. Training dataset contains {count} different types. Here is a list of all of them: {list}.',
        'faq.q3': 'What is this good for?',
        'faq.a3': 'This app helps fellow chili lovers identify their pepper varieties. It is also a showcase of how deep learning can solve fine-grained visual recognition tasks right in the browser.',
        'faq.q4': 'What happens to my data?',
        'faq.a4': 'No image that you take with or add to this application is uploaded or stored on any server. Your images never leave your device, because all preprocessing and neural network inference run locally in your browser via WebAssembly.',
        'faq.q5': 'Credits',
        'faq.a5Part1': 'The machine learning workflow and training concepts come from the excellent ',
        'faq.a5Link1': 'fast.ai course',
        'faq.a5Part2': '. Built by ',
        'faq.a5Link2': 'tisza.dev',
        'faq.a5Part3': '.',
        'footer.text': 'Deep Chili Classifier · Powered by ONNX Runtime Web & ResNet-18 · All inference runs locally in your browser',
        'error.modelLoad': 'Could not load the model. Please check your connection and try again.',
        'error.imageLoad': 'Could not read that image. Please try another photo.',
        'error.inference': 'Classification failed. Please try a different photo.',
        'model.retry': 'Retry loading model',
        'status.loadingModel': 'Loading model...',
        'status.loadingImage': 'Loading image...',
        'status.runningModel': 'Running model...',
        'status.addPhoto': 'Add or take a picture...',
        'status.photoReady': 'Photo ready — load the model to identify this chili pepper.',
        'status.complete': 'Classification complete. Try another photo anytime!',
        'action.replacePhoto': 'Replace photo',
        'action.choosePhoto': 'Choose photo',
        'action.clear': 'Clear',
        'samples.label': 'Or try a sample pepper:',
        'samples.ariaLabel': 'Try sample {name}',
        'model.titleReady': 'ResNet-18 Model Ready',
        'model.titleIdle': 'In-Browser AI Model',
        'model.descReady': 'Runs locally via WebAssembly — images never leave your device.',
        'model.descIdle': 'Downloaded once and cached in your browser for private inference.',
        'model.loadButton': 'Load model (48 MB)',
        'model.readyChip': 'Ready',
        'steps.heading': 'How it works',
        'steps.1.title': 'Load the neural network',
        'steps.1.desc': 'Click "Load model (48 MB)" to initialize the ResNet-18 classifier locally in your browser.',
        'steps.2.title': 'Add a chili photo',
        'steps.2.desc': 'Drop an image, choose from your device, paste from clipboard, or click a sample thumbnail.',
        'steps.3.title': 'Get your top 5 matches',
        'steps.3.desc': 'See ranked varieties with confidence percentages and compare with reference photos.',
        'drop.errorMultiple': 'Please drop only one image at a time.',
        'drop.errorInvalid': 'Please select a valid image file (JPG, PNG, WebP, etc.).',
        'drop.ariaLabel': 'Image Dropzone',
        'drop.activeTitle': 'Drop to classify',
        'drop.activeSubtitle': 'Release your chili photo here',
        'drop.idleTitle': 'Drop a chili photo here',
        'drop.idleSubtitle': 'Click to browse, take a photo, or paste (Ctrl/⌘ + V)',
        'drop.idleHint': 'JPG, PNG, WebP · Auto-cropped to 224×224',
        'results.title': 'Top Predictions',
        'results.hint': 'Click a match to compare',
        'results.lowConfidence': 'Low confidence match. Try a clearer, well-lit close-up of the chili pepper — or it may not be among the {count} supported varieties.',
        'results.imageAlt': 'image of {name}',
        'results.topMatchChip': 'Top match',
        'results.referenceConfidence': 'Reference photo · {percentage}% confidence',
        'results.referenceAlt': 'Reference photo of {name}',
        'common.closePreview': 'Close preview',
    },
    hu: {
        'doc.title': 'Chilipaprika-felismerő',
        'app.title': 'Chilipaprika-felismerő',
        'app.subtitle': 'Vizuális azonosítás {count} paprikafajtához',
        'app.badgeOnDevice': '100% helyben fut',
        'app.languageLabel': 'Nyelv',
        'hero.title': 'Azonosítsd a chilipaprikádat másodpercek alatt.',
        'hero.bodyBefore': 'Tölts fel vagy készíts egy fotót egy chilipaprikáról, és azonnal megkapod a legjobb 5 találatot ',
        'hero.bodyStrong': '{count} fajta',
        'hero.bodyAfter': ' közül — egy teljesen a böngésződben futó ResNet-18 modell segítségével.',
        'explorer.accordionTitle': 'Mind a(z) {count} támogatott chilifajta böngészése',
        'explorer.searchPlaceholder': 'Keresés {count} chilifajta között...',
        'explorer.clearSearch': 'Keresés törlése',
        'explorer.showing': '{shown} / {total} megjelenítve',
        'explorer.noMatch': 'Nincs „{query}” keresésre illeszkedő chilifajta.',
        'explorer.tryPhoto': 'Fotó felismerésének kipróbálása',
        'faq.heading': 'Gyakran Ismételt Kérdések',
        'faq.q1': 'Hogyan használhatom?',
        'faq.a1': 'Először töltsd be a modellt, majd koppints a feltöltési területre egy fotó készítéséhez vagy kiválasztásához, húzz rá egy képfájlt, illessz be egy képet a vágólapról, vagy válassz a mintapaprikák közül. {count} különböző chilifajta támogatott — ha a képed egy másik fajtát ábrázol, a becslés nem lesz pontos.',
        'faq.q2': 'Milyen chilifajtákat ismer a modell?',
        'faq.a2': 'A modell adathalmazát webes kereséssel gyűjtöttük össze. A tanító adathalmaz {count} különböző fajtát tartalmaz. Íme a teljes lista: {list}.',
        'faq.q3': 'Mire jó ez az alkalmazás?',
        'faq.a3': 'Ez az alkalmazás segít a chilirajongóknak azonosítani a paprikafajtákat. Egyben bemutatja, hogyan oldhat meg a mélytanulás finom vizuális felismerési feladatokat közvetlenül a böngészőben.',
        'faq.q4': 'Mi történik az adataimmal?',
        'faq.a4': 'Egyetlen készített vagy feltöltött kép sem kerül feltöltésre vagy tárolásra semmilyen szerveren. A képeid soha nem hagyják el az eszközödet, mert minden előfeldolgozás és neurális hálós következtetés helyben, a böngésződben fut WebAssembly segítségével.',
        'faq.q5': 'Köszönetnyilvánítás',
        'faq.a5Part1': 'A gépi tanulási folyamat és a tanítási elvek a kiváló ',
        'faq.a5Link1': 'fast.ai kurzusból',
        'faq.a5Part2': ' származnak. Készítette: ',
        'faq.a5Link2': 'tisza.dev',
        'faq.a5Part3': '.',
        'footer.text': 'Deep Chili Classifier · ONNX Runtime Web & ResNet-18 · Minden számítás helyben, a böngésződben fut',
        'error.modelLoad': 'Nem sikerült betölteni a modellt. Ellenőrizd a kapcsolatodat, és próbáld újra.',
        'error.imageLoad': 'Nem sikerült beolvasni a képet. Kérlek, próbálj egy másik fotót.',
        'error.inference': 'A felismerés sikertelen volt. Kérlek, próbálj egy másik fotót.',
        'model.retry': 'Modell újratöltése',
        'status.loadingModel': 'Modell betöltése...',
        'status.loadingImage': 'Kép betöltése...',
        'status.runningModel': 'Modell futtatása...',
        'status.addPhoto': 'Adj hozzá vagy készíts egy képet...',
        'status.photoReady': 'A fotó kész — töltsd be a modellt a chilipaprika azonosításához.',
        'status.complete': 'A felismerés kész. Próbálj ki bármikor egy másik fotót!',
        'action.replacePhoto': 'Fotó cseréje',
        'action.choosePhoto': 'Fotó választása',
        'action.clear': 'Törlés',
        'samples.label': 'Vagy próbálj ki egy mintapaprikát:',
        'samples.ariaLabel': 'Minta kipróbálása: {name}',
        'model.titleReady': 'ResNet-18 modell kész',
        'model.titleIdle': 'Böngészős AI-modell',
        'model.descReady': 'Helyben fut WebAssembly segítségével — a képek nem hagyják el az eszközödet.',
        'model.descIdle': 'Egyszer töltődik le, és a böngésző gyorsítótárában marad a privát futtatáshoz.',
        'model.loadButton': 'Modell betöltése (48 MB)',
        'model.readyChip': 'Kész',
        'steps.heading': 'Hogyan működik',
        'steps.1.title': 'Neurális háló betöltése',
        'steps.1.desc': 'Kattints a „Modell betöltése (48 MB)” gombra a ResNet-18 osztályozó helyi elindításához.',
        'steps.2.title': 'Chilifotó hozzáadása',
        'steps.2.desc': 'Húzz be egy képet, válassz az eszközödről, illessz be a vágólapról, vagy kattints egy mintára.',
        'steps.3.title': 'Top 5 találat megtekintése',
        'steps.3.desc': 'Nézd meg a rangsorolt fajtákat valószínűségi százalékokkal és referenciafotókkal.',
        'drop.errorMultiple': 'Kérlek, egyszerre csak egy képet húzz ide.',
        'drop.errorInvalid': 'Kérlek, érvényes képfájlt válassz (JPG, PNG, WebP stb.).',
        'drop.ariaLabel': 'Képfeltöltési terület',
        'drop.activeTitle': 'Engedd el a felismeréshez',
        'drop.activeSubtitle': 'Engedd el itt a chilifotót',
        'drop.idleTitle': 'Húzz ide egy chilifotót',
        'drop.idleSubtitle': 'Kattints a tallózáshoz, fotózz, vagy illessz be (Ctrl/⌘ + V)',
        'drop.idleHint': 'JPG, PNG, WebP · Automatikusan 224×224-re vágva',
        'results.title': 'Legjobb találatok',
        'results.hint': 'Kattints egy találatra az összehasonlításhoz',
        'results.lowConfidence': 'Alacsony megbízhatóságú találat. Próbálj egy tisztább, jól megvilágított közelképet — vagy lehet, hogy nem szerepel a {count} támogatott fajta között.',
        'results.imageAlt': '{name} képe',
        'results.topMatchChip': 'Legjobb találat',
        'results.referenceConfidence': 'Referenciafotó · {percentage}% megbízhatóság',
        'results.referenceAlt': '{name} referenciafotója',
        'common.closePreview': 'Előnézet bezárása',
    },
    es: {
        'doc.title': 'Clasificador de Chiles',
        'app.title': 'Clasificador de Chiles',
        'app.subtitle': 'Identificación visual de {count} variedades de chile',
        'app.badgeOnDevice': '100% en tu dispositivo',
        'app.languageLabel': 'Idioma',
        'hero.title': 'Identifica tu chile en segundos.',
        'hero.bodyBefore': 'Sube o toma una foto de un chile para obtener al instante las 5 mejores predicciones entre ',
        'hero.bodyStrong': '{count} variedades',
        'hero.bodyAfter': ' — impulsado por un modelo ResNet-18 que se ejecuta completamente en tu navegador.',
        'explorer.accordionTitle': 'Explorar las {count} variedades de chile compatibles',
        'explorer.searchPlaceholder': 'Buscar {count} variedades de chile...',
        'explorer.clearSearch': 'Borrar búsqueda',
        'explorer.showing': 'Mostrando {shown} de {total}',
        'explorer.noMatch': 'Ninguna variedad de chile coincide con “{query}”.',
        'explorer.tryPhoto': 'Probar a clasificar esta foto',
        'faq.heading': 'Preguntas Frecuentes',
        'faq.q1': '¿Cómo se usa?',
        'faq.a1': 'Primero carga el modelo y luego toca la zona de carga para tomar o elegir una foto, arrastra y suelta un archivo de imagen, pega una imagen desde el portapapeles o haz clic en uno de los chiles de muestra. Ten en cuenta que se admiten {count} tipos diferentes de chile: si tu imagen muestra otra variedad, la predicción no será precisa.',
        'faq.q2': '¿Qué tipos de chile reconoce el clasificador?',
        'faq.a2': 'El conjunto de datos para este clasificador se recopiló mediante búsqueda web. El conjunto de entrenamiento contiene {count} tipos diferentes. Aquí tienes la lista completa: {list}.',
        'faq.q3': '¿Para qué sirve?',
        'faq.a3': 'Esta aplicación ayuda a los amantes del picante a identificar sus variedades de chile. También demuestra cómo el aprendizaje profundo puede resolver tareas de reconocimiento visual detallado directamente en el navegador.',
        'faq.q4': '¿Qué pasa con mis datos?',
        'faq.a4': 'Ninguna imagen que tomes o añadas a esta aplicación se sube ni se almacena en ningún servidor. Tus imágenes nunca salen de tu dispositivo, porque todo el preprocesamiento y la inferencia de la red neuronal se ejecutan localmente en tu navegador mediante WebAssembly.',
        'faq.q5': 'Créditos',
        'faq.a5Part1': 'El flujo de trabajo de aprendizaje automático y los conceptos de entrenamiento provienen del excelente ',
        'faq.a5Link1': 'curso de fast.ai',
        'faq.a5Part2': '. Desarrollado por ',
        'faq.a5Link2': 'tisza.dev',
        'faq.a5Part3': '.',
        'footer.text': 'Deep Chili Classifier · Con ONNX Runtime Web y ResNet-18 · Toda la inferencia se ejecuta localmente en tu navegador',
        'error.modelLoad': 'No se pudo cargar el modelo. Comprueba tu conexión e inténtalo de nuevo.',
        'error.imageLoad': 'No se pudo leer esa imagen. Prueba con otra foto.',
        'error.inference': 'Falló la clasificación. Prueba con una foto diferente.',
        'model.retry': 'Reintentar carga del modelo',
        'status.loadingModel': 'Cargando modelo...',
        'status.loadingImage': 'Cargando imagen...',
        'status.runningModel': 'Ejecutando modelo...',
        'status.addPhoto': 'Añade o toma una foto...',
        'status.photoReady': 'Foto lista — carga el modelo para identificar este chile.',
        'status.complete': 'Clasificación completa. ¡Prueba otra foto cuando quieras!',
        'action.replacePhoto': 'Cambiar foto',
        'action.choosePhoto': 'Elegir foto',
        'action.clear': 'Borrar',
        'samples.label': 'O prueba con un chile de muestra:',
        'samples.ariaLabel': 'Probar muestra {name}',
        'model.titleReady': 'Modelo ResNet-18 listo',
        'model.titleIdle': 'Modelo de IA en el navegador',
        'model.descReady': 'Se ejecuta localmente con WebAssembly — las imágenes nunca salen de tu dispositivo.',
        'model.descIdle': 'Se descarga una vez y se guarda en caché en tu navegador para inferencia privada.',
        'model.loadButton': 'Cargar modelo (48 MB)',
        'model.readyChip': 'Listo',
        'steps.heading': 'Cómo funciona',
        'steps.1.title': 'Carga la red neuronal',
        'steps.1.desc': 'Haz clic en «Cargar modelo (48 MB)» para inicializar el clasificador ResNet-18 localmente en tu navegador.',
        'steps.2.title': 'Añade una foto de chile',
        'steps.2.desc': 'Suelta una imagen, elige desde tu dispositivo, pega desde el portapapeles o haz clic en una muestra.',
        'steps.3.title': 'Obtén tus 5 mejores coincidencias',
        'steps.3.desc': 'Consulta las variedades clasificadas con porcentajes de confianza y compáralas con fotos de referencia.',
        'drop.errorMultiple': 'Suelta solo una imagen a la vez.',
        'drop.errorInvalid': 'Selecciona un archivo de imagen válido (JPG, PNG, WebP, etc.).',
        'drop.ariaLabel': 'Zona para soltar imágenes',
        'drop.activeTitle': 'Suelta para clasificar',
        'drop.activeSubtitle': 'Suelta aquí tu foto del chile',
        'drop.idleTitle': 'Suelta una foto de chile aquí',
        'drop.idleSubtitle': 'Haz clic para buscar, tomar una foto o pegar (Ctrl/⌘ + V)',
        'drop.idleHint': 'JPG, PNG, WebP · Recorte automático a 224×224',
        'results.title': 'Mejores predicciones',
        'results.hint': 'Haz clic en una coincidencia para comparar',
        'results.lowConfidence': 'Coincidencia de baja confianza. Prueba con un primer plano más claro y bien iluminado — o puede que no esté entre las {count} variedades compatibles.',
        'results.imageAlt': 'imagen de {name}',
        'results.topMatchChip': 'Mejor coincidencia',
        'results.referenceConfidence': 'Foto de referencia · {percentage}% de confianza',
        'results.referenceAlt': 'Foto de referencia de {name}',
        'common.closePreview': 'Cerrar vista previa',
    },
    fr: {
        'doc.title': 'Classificateur de Piments',
        'app.title': 'Classificateur de Piments',
        'app.subtitle': 'Identification visuelle de {count} variétés de piments',
        'app.badgeOnDevice': '100% local',
        'app.languageLabel': 'Langue',
        'hero.title': 'Identifiez votre piment en quelques secondes.',
        'hero.bodyBefore': 'Importez ou prenez en photo un piment pour obtenir instantanément les 5 meilleures prédictions parmi ',
        'hero.bodyStrong': '{count} variétés',
        'hero.bodyAfter': ' — propulsé par un modèle ResNet-18 exécuté entièrement dans votre navigateur.',
        'explorer.accordionTitle': 'Parcourir les {count} variétés de piments prises en charge',
        'explorer.searchPlaceholder': 'Rechercher parmi {count} variétés de piments...',
        'explorer.clearSearch': 'Effacer la recherche',
        'explorer.showing': '{shown} sur {total} affichées',
        'explorer.noMatch': 'Aucune variété de piment ne correspond à « {query} ».',
        'explorer.tryPhoto': 'Essayer de classifier cette photo',
        'faq.heading': 'Questions Fréquentes',
        'faq.q1': 'Comment utiliser cet outil ?',
        'faq.a1': 'Chargez d’abord le modèle, puis touchez la zone de dépôt pour prendre ou choisir une photo, glissez-déposez un fichier image, collez une image depuis votre presse-papiers ou cliquez sur l’un des piments d’exemple. Notez que {count} types différents de piments sont pris en charge — si votre image montre une autre variété, la prédiction ne sera pas exacte.',
        'faq.q2': 'Quels types de piments le classificateur connaît-il ?',
        'faq.a2': 'Le jeu de données de ce classificateur a été collecté via une recherche web. Le jeu d’entraînement contient {count} types différents. Voici la liste complète : {list}.',
        'faq.q3': 'À quoi cela sert-il ?',
        'faq.a3': 'Cette application aide les amateurs de piments à identifier leurs variétés. Elle illustre également comment l’apprentissage profond peut résoudre des tâches de reconnaissance visuelle fine directement dans le navigateur.',
        'faq.q4': 'Que deviennent mes données ?',
        'faq.a4': 'Aucune image que vous prenez ou ajoutez à cette application n’est envoyée ni stockée sur un serveur. Vos images ne quittent jamais votre appareil, car tout le prétraitement et l’inférence du réseau neuronal s’exécutent localement dans votre navigateur via WebAssembly.',
        'faq.q5': 'Crédits',
        'faq.a5Part1': 'Le flux de travail d’apprentissage automatique et les concepts d’entraînement proviennent de l’excellent ',
        'faq.a5Link1': 'cours fast.ai',
        'faq.a5Part2': '. Développé par ',
        'faq.a5Link2': 'tisza.dev',
        'faq.a5Part3': '.',
        'footer.text': 'Deep Chili Classifier · Propulsé par ONNX Runtime Web & ResNet-18 · Toute l’inférence s’exécute localement dans votre navigateur',
        'error.modelLoad': 'Impossible de charger le modèle. Vérifiez votre connexion et réessayez.',
        'error.imageLoad': 'Impossible de lire cette image. Veuillez essayer une autre photo.',
        'error.inference': 'La classification a échoué. Veuillez essayer une autre photo.',
        'model.retry': 'Réessayer le chargement',
        'status.loadingModel': 'Chargement du modèle...',
        'status.loadingImage': 'Chargement de l’image...',
        'status.runningModel': 'Exécution du modèle...',
        'status.addPhoto': 'Ajoutez ou prenez une photo...',
        'status.photoReady': 'Photo prête — chargez le modèle pour identifier ce piment.',
        'status.complete': 'Classification terminée. Essayez une autre photo à tout moment !',
        'action.replacePhoto': 'Remplacer la photo',
        'action.choosePhoto': 'Choisir une photo',
        'action.clear': 'Effacer',
        'samples.label': 'Ou essayez un piment d’exemple :',
        'samples.ariaLabel': 'Essayer l’exemple {name}',
        'model.titleReady': 'Modèle ResNet-18 prêt',
        'model.titleIdle': 'Modèle IA dans le navigateur',
        'model.descReady': 'Exécuté localement via WebAssembly — les images ne quittent jamais votre appareil.',
        'model.descIdle': 'Téléchargé une seule fois et mis en cache dans votre navigateur pour une inférence privée.',
        'model.loadButton': 'Charger le modèle (48 Mo)',
        'model.readyChip': 'Prêt',
        'steps.heading': 'Comment ça marche',
        'steps.1.title': 'Chargez le réseau neuronal',
        'steps.1.desc': 'Cliquez sur « Charger le modèle (48 Mo) » pour initialiser le classificateur ResNet-18 localement dans votre navigateur.',
        'steps.2.title': 'Ajoutez une photo de piment',
        'steps.2.desc': 'Déposez une image, choisissez-la sur votre appareil, collez depuis le presse-papiers ou cliquez sur une miniature.',
        'steps.3.title': 'Obtenez vos 5 meilleurs résultats',
        'steps.3.desc': 'Consultez les variétés classées avec leurs pourcentages de confiance et comparez avec les photos de référence.',
        'drop.errorMultiple': 'Veuillez déposer une seule image à la fois.',
        'drop.errorInvalid': 'Veuillez sélectionner un fichier image valide (JPG, PNG, WebP, etc.).',
        'drop.ariaLabel': 'Zone de dépôt d’image',
        'drop.activeTitle': 'Déposez pour classifier',
        'drop.activeSubtitle': 'Relâchez votre photo de piment ici',
        'drop.idleTitle': 'Déposez une photo de piment ici',
        'drop.idleSubtitle': 'Cliquez pour parcourir, prendre une photo ou coller (Ctrl/⌘ + V)',
        'drop.idleHint': 'JPG, PNG, WebP · Recadrage auto en 224×224',
        'results.title': 'Meilleures prédictions',
        'results.hint': 'Cliquez sur un résultat pour comparer',
        'results.lowConfidence': 'Correspondance peu fiable. Essayez un gros plan plus net et bien éclairé — ou ce piment ne fait peut-être pas partie des {count} variétés prises en charge.',
        'results.imageAlt': 'image de {name}',
        'results.topMatchChip': 'Meilleur résultat',
        'results.referenceConfidence': 'Photo de référence · {percentage}% de confiance',
        'results.referenceAlt': 'Photo de référence de {name}',
        'common.closePreview': 'Fermer l’aperçu',
    },
    de: {
        'doc.title': 'Chili-Klassifizierer',
        'app.title': 'Chili-Klassifizierer',
        'app.subtitle': 'Visuelle Erkennung für {count} Chilisorten',
        'app.badgeOnDevice': '100% lokal auf dem Gerät',
        'app.languageLabel': 'Sprache',
        'hero.title': 'Erkenne deine Chilischote in Sekunden.',
        'hero.bodyBefore': 'Lade ein Foto einer Chilischote hoch oder nimm eines auf, um sofort die Top-5-Vorhersagen aus ',
        'hero.bodyStrong': '{count} Sorten',
        'hero.bodyAfter': ' zu erhalten — angetrieben von einem ResNet-18-Modell, das vollständig in deinem Browser läuft.',
        'explorer.accordionTitle': 'Alle {count} unterstützten Chilisorten durchsuchen',
        'explorer.searchPlaceholder': '{count} Chilisorten durchsuchen...',
        'explorer.clearSearch': 'Suche löschen',
        'explorer.showing': '{shown} von {total} angezeigt',
        'explorer.noMatch': 'Keine Chilisorte passt zu „{query}“.',
        'explorer.tryPhoto': 'Dieses Foto klassifizieren',
        'faq.heading': 'Häufig gestellte Fragen',
        'faq.q1': 'Wie verwende ich das?',
        'faq.a1': 'Lade zuerst das Modell, tippe dann auf den Ablagebereich, um ein Foto aufzunehmen oder auszuwählen, ziehe eine Bilddatei hinein, füge ein Bild aus der Zwischenablage ein oder klicke auf eine der Beispiel-Chilis. Beachte, dass {count} verschiedene Chilisorten unterstützt werden — wenn dein Bild eine andere Sorte zeigt, ist die Vorhersage nicht genau.',
        'faq.q2': 'Welche Chilisorten kennt der Klassifizierer?',
        'faq.a2': 'Der Datensatz für diesen Klassifizierer wurde per Websuche gesammelt. Der Trainingsdatensatz enthält {count} verschiedene Sorten. Hier ist die vollständige Liste: {list}.',
        'faq.q3': 'Wofür ist das gut?',
        'faq.a3': 'Diese App hilft Chili-Liebhabern dabei, ihre Paprika- und Chilisorten zu bestimmen. Außerdem zeigt sie, wie Deep Learning feinkörnige Bilderkennungsaufgaben direkt im Browser lösen kann.',
        'faq.q4': 'Was passiert mit meinen Daten?',
        'faq.a4': 'Kein Bild, das du mit dieser Anwendung aufnimmst oder hinzufügst, wird auf einen Server hochgeladen oder dort gespeichert. Deine Bilder verlassen niemals dein Gerät, da die gesamte Vorverarbeitung und Inferenz lokal in deinem Browser über WebAssembly läuft.',
        'faq.q5': 'Danksagung',
        'faq.a5Part1': 'Der Machine-Learning-Workflow und die Trainingskonzepte stammen aus dem hervorragenden ',
        'faq.a5Link1': 'fast.ai-Kurs',
        'faq.a5Part2': '. Erstellt von ',
        'faq.a5Link2': 'tisza.dev',
        'faq.a5Part3': '.',
        'footer.text': 'Deep Chili Classifier · Betrieben mit ONNX Runtime Web & ResNet-18 · Die gesamte Inferenz läuft lokal in deinem Browser',
        'error.modelLoad': 'Das Modell konnte nicht geladen werden. Bitte prüfe deine Verbindung und versuche es erneut.',
        'error.imageLoad': 'Dieses Bild konnte nicht gelesen werden. Bitte versuche ein anderes Foto.',
        'error.inference': 'Die Klassifizierung ist fehlgeschlagen. Bitte versuche ein anderes Foto.',
        'model.retry': 'Modell erneut laden',
        'status.loadingModel': 'Modell wird geladen...',
        'status.loadingImage': 'Bild wird geladen...',
        'status.runningModel': 'Modell wird ausgeführt...',
        'status.addPhoto': 'Foto hinzufügen oder aufnehmen...',
        'status.photoReady': 'Foto bereit — lade das Modell, um diese Chilischote zu erkennen.',
        'status.complete': 'Klassifizierung abgeschlossen. Probiere jederzeit ein weiteres Foto aus!',
        'action.replacePhoto': 'Foto ersetzen',
        'action.choosePhoto': 'Foto auswählen',
        'action.clear': 'Löschen',
        'samples.label': 'Oder probiere eine Beispiel-Chili:',
        'samples.ariaLabel': 'Beispiel ausprobieren: {name}',
        'model.titleReady': 'ResNet-18-Modell bereit',
        'model.titleIdle': 'KI-Modell im Browser',
        'model.descReady': 'Läuft lokal über WebAssembly — Bilder verlassen niemals dein Gerät.',
        'model.descIdle': 'Wird einmal heruntergeladen und im Browser für private Inferenz zwischengespeichert.',
        'model.loadButton': 'Modell laden (48 MB)',
        'model.readyChip': 'Bereit',
        'steps.heading': 'So funktioniert es',
        'steps.1.title': 'Neuronales Netz laden',
        'steps.1.desc': 'Klicke auf „Modell laden (48 MB)“, um den ResNet-18-Klassifizierer lokal in deinem Browser zu starten.',
        'steps.2.title': 'Chili-Foto hinzufügen',
        'steps.2.desc': 'Bild hineinziehen, vom Gerät auswählen, aus der Zwischenablage einfügen oder ein Beispiel anklicken.',
        'steps.3.title': 'Top-5-Treffer erhalten',
        'steps.3.desc': 'Sieh dir die sortierten Sorten mit Wahrscheinlichkeiten an und vergleiche sie mit Referenzfotos.',
        'drop.errorMultiple': 'Bitte ziehe nur ein Bild auf einmal hinein.',
        'drop.errorInvalid': 'Bitte wähle eine gültige Bilddatei aus (JPG, PNG, WebP usw.).',
        'drop.ariaLabel': 'Bild-Ablagebereich',
        'drop.activeTitle': 'Zum Klassifizieren ablegen',
        'drop.activeSubtitle': 'Lass dein Chili-Foto hier los',
        'drop.idleTitle': 'Chili-Foto hier ablegen',
        'drop.idleSubtitle': 'Klicken zum Auswählen, Fotografieren oder Einfügen (Strg/⌘ + V)',
        'drop.idleHint': 'JPG, PNG, WebP · Automatisch auf 224×224 zugeschnitten',
        'results.title': 'Top-Vorhersagen',
        'results.hint': 'Zum Vergleichen auf einen Treffer klicken',
        'results.lowConfidence': 'Treffer mit geringer Sicherheit. Versuche eine schärfere, gut beleuchtete Nahaufnahme — oder die Sorte gehört nicht zu den {count} unterstützten Sorten.',
        'results.imageAlt': 'Bild von {name}',
        'results.topMatchChip': 'Bester Treffer',
        'results.referenceConfidence': 'Referenzfoto · {percentage}% Sicherheit',
        'results.referenceAlt': 'Referenzfoto von {name}',
        'common.closePreview': 'Vorschau schließen',
    },
    zh: {
        'doc.title': '深度辣椒识别器',
        'app.title': '辣椒品种识别器',
        'app.subtitle': '支持 {count} 种辣椒品种的图像识别',
        'app.badgeOnDevice': '100% 本地运行',
        'app.languageLabel': '语言',
        'hero.title': '几秒钟识别你的辣椒品种。',
        'hero.bodyBefore': '上传或拍摄一张辣椒照片，即可立即获得 ',
        'hero.bodyStrong': '{count} 种品种',
        'hero.bodyAfter': ' 中的前 5 名预测结果 — 由完全在浏览器本地运行的 ResNet-18 模型驱动。',
        'explorer.accordionTitle': '浏览全部 {count} 种支持的辣椒品种',
        'explorer.searchPlaceholder': '搜索 {count} 种辣椒品种...',
        'explorer.clearSearch': '清除搜索',
        'explorer.showing': '显示 {shown} / {total}',
        'explorer.noMatch': '没有匹配“{query}”的辣椒品种。',
        'explorer.tryPhoto': '用这张照片进行识别',
        'faq.heading': '常见问题',
        'faq.q1': '如何使用？',
        'faq.a1': '首先加载模型，然后点击上传区域拍照或选择照片、拖放图片文件、从剪贴板粘贴图片，或点击示例辣椒。请注意，目前支持 {count} 种不同的辣椒品种 — 如果你的图片是其他品种，预测结果可能不准确。',
        'faq.q2': '这个识别器认识哪些辣椒品种？',
        'faq.a2': '本识别器的数据集通过网络搜索收集，训练数据集包含 {count} 种不同品种。完整列表如下：{list}。',
        'faq.q3': '这有什么用？',
        'faq.a3': '这款应用帮助辣椒爱好者识别不同的辣椒品种，同时也展示了深度学习如何直接在浏览器中完成细粒度视觉识别任务。',
        'faq.q4': '我的数据会怎么处理？',
        'faq.a4': '你拍摄或添加的任何图片都不会上传或存储在任何服务器上。由于所有预处理和神经网络推理均通过 WebAssembly 在你的浏览器本地运行，你的图片永远不会离开你的设备。',
        'faq.q5': '致谢',
        'faq.a5Part1': '机器学习流程和训练理念来自出色的 ',
        'faq.a5Link1': 'fast.ai 课程',
        'faq.a5Part2': '。由 ',
        'faq.a5Link2': 'tisza.dev',
        'faq.a5Part3': ' 构建。',
        'footer.text': 'Deep Chili Classifier · 基于 ONNX Runtime Web 与 ResNet-18 · 所有推理均在浏览器本地运行',
        'error.modelLoad': '无法加载模型，请检查网络连接后重试。',
        'error.imageLoad': '无法读取该图片，请尝试其他照片。',
        'error.inference': '识别失败，请尝试另一张照片。',
        'model.retry': '重新加载模型',
        'status.loadingModel': '正在加载模型...',
        'status.loadingImage': '正在加载图片...',
        'status.runningModel': '正在运行模型...',
        'status.addPhoto': '添加或拍摄照片...',
        'status.photoReady': '照片已就绪 — 请加载模型以识别此辣椒。',
        'status.complete': '识别完成，随时可以再试一张照片！',
        'action.replacePhoto': '更换照片',
        'action.choosePhoto': '选择照片',
        'action.clear': '清除',
        'samples.label': '或试试示例辣椒：',
        'samples.ariaLabel': '尝试示例 {name}',
        'model.titleReady': 'ResNet-18 模型已就绪',
        'model.titleIdle': '浏览器内 AI 模型',
        'model.descReady': '通过 WebAssembly 本地运行 — 图片永远不会离开你的设备。',
        'model.descIdle': '只需下载一次并缓存在浏览器中，保障隐私推理。',
        'model.loadButton': '加载模型 (48 MB)',
        'model.readyChip': '已就绪',
        'steps.heading': '使用步骤',
        'steps.1.title': '加载神经网络',
        'steps.1.desc': '点击“加载模型 (48 MB)”在浏览器本地初始化 ResNet-18 分类器。',
        'steps.2.title': '添加辣椒照片',
        'steps.2.desc': '拖放图片、从设备选择、从剪贴板粘贴，或点击示例缩略图。',
        'steps.3.title': '查看前 5 名匹配结果',
        'steps.3.desc': '查看按置信度排序的品种百分比，并与参考照片进行对比。',
        'drop.errorMultiple': '一次请只拖放一张图片。',
        'drop.errorInvalid': '请选择有效的图片文件（JPG、PNG、WebP 等）。',
        'drop.ariaLabel': '图片拖放区域',
        'drop.activeTitle': '松开以开始识别',
        'drop.activeSubtitle': '在此处松开你的辣椒照片',
        'drop.idleTitle': '将辣椒照片拖放到此处',
        'drop.idleSubtitle': '点击浏览、拍照或粘贴 (Ctrl/⌘ + V)',
        'drop.idleHint': 'JPG、PNG、WebP · 自动裁剪为 224×224',
        'results.title': '预测结果',
        'results.hint': '点击匹配项进行对比',
        'results.lowConfidence': '匹配置信度较低。请尝试更清晰、光线充足的辣椒特写 — 或者该品种不在支持的 {count} 种之内。',
        'results.imageAlt': '{name} 的图片',
        'results.topMatchChip': '最佳匹配',
        'results.referenceConfidence': '参考照片 · {percentage}% 置信度',
        'results.referenceAlt': '{name} 的参考照片',
        'common.closePreview': '关闭预览',
    },
};

function interpolate(template, vars) {
    if (!vars) return template;
    return template.replace(/\{(\w+)\}/g, (_, key) =>
        vars[key] !== undefined ? String(vars[key]) : `{${key}}`
    );
}

export function translate(language, key, vars) {
    const dict = TRANSLATIONS[language] || TRANSLATIONS[DEFAULT_LANGUAGE];
    const template = dict[key] ?? TRANSLATIONS[DEFAULT_LANGUAGE][key] ?? key;
    return interpolate(template, vars);
}

function getLanguageFromUrl() {
    try {
        const params = new URLSearchParams(window.location.search);
        const param = params.get(URL_PARAM)?.trim().toLowerCase();
        if (param && SUPPORTED_CODES.has(param)) {
            return param;
        }
    } catch {
        // Ignore URL parsing errors
    }
    return null;
}

function updateLanguageInUrl(language) {
    try {
        const url = new URL(window.location.href);
        if (language === DEFAULT_LANGUAGE) {
            url.searchParams.delete(URL_PARAM);
        } else {
            url.searchParams.set(URL_PARAM, language);
        }
        const nextUrl = `${url.pathname}${url.search}${url.hash}`;
        window.history.replaceState(null, '', nextUrl);
    } catch {
        // Ignore history API errors
    }
}

function getInitialLanguage() {
    const fromUrl = getLanguageFromUrl();
    if (fromUrl) {
        return fromUrl;
    }
    try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved && SUPPORTED_CODES.has(saved)) {
            return saved;
        }
    } catch {
        // Ignore storage errors (e.g. private browsing restrictions)
    }
    return DEFAULT_LANGUAGE;
}

const I18nContext = createContext({
    language: DEFAULT_LANGUAGE,
    setLanguage: () => {},
    t: (key, vars) => translate(DEFAULT_LANGUAGE, key, vars),
});

export function I18nProvider({ children, initialLanguage }) {
    const [language, setLanguageState] = useState(() => {
        if (initialLanguage && SUPPORTED_CODES.has(initialLanguage)) {
            return initialLanguage;
        }
        return getInitialLanguage();
    });

    const setLanguage = useCallback(nextLang => {
        if (!SUPPORTED_CODES.has(nextLang)) return;
        setLanguageState(nextLang);
        updateLanguageInUrl(nextLang);
        try {
            window.localStorage.setItem(STORAGE_KEY, nextLang);
        } catch {
            // Ignore storage errors
        }
    }, []);

    useEffect(() => {
        const handlePopState = () => {
            const fromUrl = getLanguageFromUrl();
            setLanguageState(fromUrl ?? DEFAULT_LANGUAGE);
        };
        window.addEventListener('popstate', handlePopState);
        return () => window.removeEventListener('popstate', handlePopState);
    }, []);

    const t = useCallback((key, vars) => translate(language, key, vars), [language]);

    useEffect(() => {
        if (typeof document !== 'undefined') {
            document.documentElement.lang = language;
            document.title = translate(language, 'doc.title');
        }
    }, [language]);

    const value = useMemo(() => ({ language, setLanguage, t }), [language, setLanguage, t]);

    return (
        <I18nContext.Provider value={value}>
            {children}
        </I18nContext.Provider>
    );
}

export function useI18n() {
    return useContext(I18nContext);
}
