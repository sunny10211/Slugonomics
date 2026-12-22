/* Accessibility page (index.html#accessibility) and the extra privacy tools on index.html#privacy.
   - LEGAL.accessibility: the statement, same shape as the sections in assets/legal.js.
     Keep "What doesn't work well yet" honest: when something is fixed, change it here in all four languages
     and bump LEGAL.a11yUpdated. Never write "ADA compliant" or "certified": nobody has certified this site.
   - SlugPanels: the display settings, shared-computer mode, saved-data list and download.
   Uses LANG, t(), tx(), $, esc and toast from index.html when it runs. */
window.LEGAL = window.LEGAL || {};
LEGAL.a11yUpdated = '2026-12-22';
LEGAL.accessibility = [
{id:'goal',
 h:{en:'Our goal',es:'Nuestra meta',ko:'목표',zh:'我们的目标'},
 b:{en:'<p>Money help should work for every student, including students who use a keyboard, a screen reader, larger text or captions. We build Slugonomics to meet the <a href="https://www.w3.org/TR/WCAG22/" target="_blank" rel="noopener">Web Content Accessibility Guidelines (WCAG) 2.2, Level AA</a>. That includes everything in WCAG 2.1 AA, the standard the University of California and the <a href="https://www.ada.gov/resources/2024-03-08-web-rule/" target="_blank" rel="noopener">ADA rule for public universities</a> use. Slugonomics is an independent student project, not a UC Santa Cruz website, and we hold ourselves to the same standard.</p><p>Today the site <b>partly meets</b> that standard. The parts that don\'t are listed below.</p>',
    es:'<p>La ayuda con el dinero debe funcionar para todos los estudiantes, también para quienes usan teclado, lector de pantalla, texto más grande o subtítulos. Construimos Slugonomics para cumplir las <a href="https://www.w3.org/TR/WCAG22/" target="_blank" rel="noopener">Pautas de Accesibilidad para el Contenido Web (WCAG) 2.2, nivel AA</a>. Eso incluye todo lo de WCAG 2.1 AA, el estándar que usan la Universidad de California y la <a href="https://www.ada.gov/resources/2024-03-08-web-rule/" target="_blank" rel="noopener">regla de la ADA para universidades públicas</a>. Slugonomics es un proyecto estudiantil independiente, no un sitio de UC Santa Cruz, y nos exigimos el mismo estándar.</p><p>Hoy el sitio cumple ese estándar <b>en parte</b>. Lo que falta está en la lista de abajo.</p>',
    ko:'<p>돈에 관한 도움은 키보드, 화면 낭독기, 큰 글씨, 자막을 쓰는 학생을 포함해 모든 학생이 이용할 수 있어야 해요. Slugonomics는 <a href="https://www.w3.org/TR/WCAG22/" target="_blank" rel="noopener">웹 콘텐츠 접근성 지침(WCAG) 2.2 AA 수준</a>을 목표로 만들어요. 여기에는 University of California와 <a href="https://www.ada.gov/resources/2024-03-08-web-rule/" target="_blank" rel="noopener">공립대학에 적용되는 ADA 규정</a>이 쓰는 기준인 WCAG 2.1 AA가 모두 포함돼요. Slugonomics는 UC Santa Cruz 웹사이트가 아닌 독립 학생 프로젝트이지만 같은 기준을 지키려고 해요.</p><p>현재 사이트는 이 기준을 <b>일부 충족</b>해요. 부족한 부분은 아래에 적어 두었어요.</p>',
    zh:'<p>理财帮助应当让每位学生都能使用，包括使用键盘、屏幕阅读器、大号文字或字幕的学生。我们以<a href="https://www.w3.org/TR/WCAG22/" target="_blank" rel="noopener">《Web 内容无障碍指南》（WCAG）2.2 AA 级</a>为目标来制作 Slugonomics。它包含 WCAG 2.1 AA 的全部要求，也就是 University of California 和<a href="https://www.ada.gov/resources/2024-03-08-web-rule/" target="_blank" rel="noopener">适用于公立大学的 ADA 规定</a>所采用的标准。Slugonomics 是独立的学生项目，不是 UC Santa Cruz 的网站，但我们以同样的标准要求自己。</p><p>目前本站<b>部分符合</b>该标准，尚未达到的部分列在下方。</p>'}},
{id:'works',
 h:{en:'What works today',es:'Lo que ya funciona',ko:'지금 되는 것',zh:'目前已支持'},
 b:{en:'<ul><li><b>Keyboard:</b> every page and game can be used without a mouse. Press Tab once for a link that skips the menu, and Escape to close menus and windows.</li><li><b>Screen readers:</b> pages have their own titles, headings and landmarks, and calculators read out new results.</li><li><b>Low vision:</b> text and button colors meet AA contrast in light and dark mode, pages work at 320 pixels wide, and the settings above add larger text and higher contrast.</li><li><b>Motion:</b> animation stops if your device asks for reduced motion, or if you choose it above.</li><li><b>Language:</b> the main site is in English, Spanish, Korean and Simplified Chinese, in plain wording.</li><li><b>Time:</b> no page or game has a countdown you have to beat.</li></ul>',
    es:'<ul><li><b>Teclado:</b> todas las páginas y juegos se pueden usar sin ratón. Pulsa Tab una vez para ver un enlace que salta el menú, y Escape para cerrar menús y ventanas.</li><li><b>Lectores de pantalla:</b> cada página tiene su propio título, encabezados y regiones, y las calculadoras leen los resultados nuevos.</li><li><b>Baja visión:</b> los colores de textos y botones cumplen el contraste AA en modo claro y oscuro, las páginas funcionan a 320 píxeles de ancho y los ajustes de arriba agregan texto más grande y más contraste.</li><li><b>Movimiento:</b> la animación se detiene si tu dispositivo pide menos movimiento o si lo eliges arriba.</li><li><b>Idioma:</b> el sitio principal está en inglés, español, coreano y chino simplificado, con palabras sencillas.</li><li><b>Tiempo:</b> ninguna página ni juego tiene una cuenta regresiva que debas vencer.</li></ul>',
    ko:'<ul><li><b>키보드:</b> 모든 페이지와 게임을 마우스 없이 쓸 수 있어요. Tab을 한 번 누르면 메뉴를 건너뛰는 링크가 나오고, Escape로 메뉴와 창을 닫아요.</li><li><b>화면 낭독기:</b> 페이지마다 고유한 제목, 머리글, 영역이 있고 계산기는 새 결과를 읽어 줘요.</li><li><b>저시력:</b> 글자와 버튼 색은 밝은 모드와 어두운 모드에서 AA 대비를 충족하고, 너비 320픽셀에서도 작동하며, 위 설정으로 글자를 키우고 대비를 높일 수 있어요.</li><li><b>움직임:</b> 기기에서 동작 줄이기를 켰거나 위에서 선택하면 애니메이션이 멈춰요.</li><li><b>언어:</b> 메인 사이트는 쉬운 말로 영어, 스페인어, 한국어, 중국어 간체를 제공해요.</li><li><b>시간:</b> 시간 안에 끝내야 하는 페이지나 게임은 없어요.</li></ul>',
    zh:'<ul><li><b>键盘：</b>所有页面和游戏都可以不用鼠标操作。按一次 Tab 会出现跳过菜单的链接，按 Escape 可关闭菜单和窗口。</li><li><b>屏幕阅读器：</b>每个页面都有自己的标题、层级标题和区域标记，计算器会读出新的结果。</li><li><b>低视力：</b>文字和按钮颜色在浅色和深色模式下都符合 AA 对比度，页面在 320 像素宽度下可正常使用，上方设置还可以放大文字、提高对比度。</li><li><b>动效：</b>如果你的设备要求减少动态效果，或你在上方选择了该项，动画就会停止。</li><li><b>语言：</b>主站提供英语、西班牙语、韩语和简体中文，用词简明。</li><li><b>时间：</b>没有任何页面或游戏需要你赶在倒计时内完成。</li></ul>'}},
{id:'gaps',
 h:{en:'What doesn\'t work well yet',es:'Lo que todavía no funciona bien',ko:'아직 부족한 점',zh:'尚待改进'},
 b:{en:'<ul><li><b>Videos:</b> the lessons don\'t have captions or transcripts yet. We are adding them now. Until then, each lesson\'s main points are written next to the player.</li><li><b>Games:</b> they are in English only.</li><li><b>Pictures in the games:</b> the room, the campus scenes and the characters are decoration, and screen readers skip most of them. Everything you need to decide is in the text.</li><li><b>Testing:</b> people who use a screen reader every day haven\'t tested the site for us yet. We would like that help.</li></ul>',
    es:'<ul><li><b>Videos:</b> las lecciones todavía no tienen subtítulos ni transcripciones. Los estamos agregando ahora. Mientras tanto, los puntos principales de cada lección están escritos junto al reproductor.</li><li><b>Juegos:</b> están solo en inglés.</li><li><b>Imágenes de los juegos:</b> el cuarto, las escenas del campus y los personajes son decoración, y los lectores de pantalla omiten la mayoría. Todo lo necesario para decidir está en el texto.</li><li><b>Pruebas:</b> todavía no lo han probado personas que usan lector de pantalla a diario. Nos gustaría contar con esa ayuda.</li></ul>',
    ko:'<ul><li><b>영상:</b> 아직 자막과 대본이 없어요. 지금 추가하고 있어요. 그때까지 각 강의의 핵심 내용은 플레이어 옆에 글로 적혀 있어요.</li><li><b>게임:</b> 영어로만 제공돼요.</li><li><b>게임 속 그림:</b> 방, 캠퍼스 장면, 캐릭터는 장식이라 화면 낭독기가 대부분 건너뛰어요. 결정에 필요한 내용은 모두 글로 있어요.</li><li><b>테스트:</b> 화면 낭독기를 매일 쓰는 분의 테스트는 아직 받지 못했어요. 도움을 기다리고 있어요.</li></ul>',
    zh:'<ul><li><b>视频：</b>课程目前还没有字幕和文字稿，我们正在添加。在此之前，每课的要点都以文字写在播放器旁边。</li><li><b>游戏：</b>仅提供英语。</li><li><b>游戏中的图片：</b>房间、校园场景和角色属于装饰，屏幕阅读器会跳过其中大部分。做决定所需的信息都有文字说明。</li><li><b>测试：</b>还没有每天使用屏幕阅读器的人帮我们测试过，我们很希望得到这样的帮助。</li></ul>'}},
{id:'tested',
 h:{en:'How we test',es:'Cómo lo probamos',ko:'테스트 방법',zh:'我们如何测试'},
 b:{en:'<p>This is our own check, not an outside audit. We run automated WCAG 2.2 AA tests (axe) on every kind of page and on the main screens of each game, in light and dark mode and at phone size, then go through them with only a keyboard. Automated tests catch only part of what can go wrong, so your reports matter.</p>',
    es:'<p>Es una revisión nuestra, no una auditoría externa. Hacemos pruebas automáticas de WCAG 2.2 AA (axe) en cada tipo de página y en las pantallas principales de cada juego, en modo claro y oscuro y en tamaño de teléfono, y luego las recorremos solo con el teclado. Las pruebas automáticas detectan solo una parte de los problemas, así que tus avisos importan.</p>',
    ko:'<p>외부 감사가 아닌 자체 점검이에요. 모든 종류의 페이지와 각 게임의 주요 화면에서 밝은 모드와 어두운 모드, 휴대폰 크기로 WCAG 2.2 AA 자동 검사(axe)를 실행하고, 키보드만으로 직접 살펴봐요. 자동 검사는 문제의 일부만 찾아내므로 여러분의 제보가 중요해요.</p>',
    zh:'<p>这是我们的自查，并非外部审核。我们在每类页面和每个游戏的主要界面上，以浅色、深色模式和手机尺寸运行 WCAG 2.2 AA 自动测试（axe），再只用键盘逐一操作。自动测试只能发现一部分问题，所以你的反馈很重要。</p>'}},
{id:'report',
 h:{en:'Tell us about a barrier',es:'Avísanos de una barrera',ko:'불편한 점 알리기',zh:'反馈障碍'},
 b:{en:'<p>If something is hard to use, or you need any of this in another format, write to {contact}. Tell us the page and what you were trying to do. You don\'t need to share a disability or a diagnosis. We aim to reply within one week.</p><p>For accommodations in UCSC classes, housing or services, contact the campus <a href="https://drc.ucsc.edu/" target="_blank" rel="noopener">Disability Resource Center</a>.</p>',
    es:'<p>Si algo te resulta difícil de usar, o necesitas algo de esto en otro formato, escribe a {contact}. Dinos la página y qué intentabas hacer. No tienes que contarnos una discapacidad ni un diagnóstico. Procuramos responder en una semana.</p><p>Para adaptaciones en clases, vivienda o servicios de UCSC, contacta al <a href="https://drc.ucsc.edu/" target="_blank" rel="noopener">Disability Resource Center</a> del campus.</p>',
    ko:'<p>쓰기 어려운 부분이 있거나 다른 형식이 필요하면 {contact}(으)로 알려 주세요. 어떤 페이지에서 무엇을 하려고 했는지 적어 주세요. 장애나 진단 내용을 밝힐 필요는 없어요. 일주일 안에 답장하려고 해요.</p><p>UCSC 수업, 기숙사, 서비스에서 편의 지원이 필요하면 캠퍼스 <a href="https://drc.ucsc.edu/" target="_blank" rel="noopener">Disability Resource Center</a>에 문의하세요.</p>',
    zh:'<p>如果有内容难以使用，或你需要其他格式，请写信至 {contact}，告诉我们是哪个页面、你当时想做什么。你不需要说明残障情况或诊断。我们力争在一周内回复。</p><p>如需 UCSC 课程、住宿或服务方面的便利安排，请联系校内的 <a href="https://drc.ucsc.edu/" target="_blank" rel="noopener">Disability Resource Center</a>。</p>'}}
];

(function () {
  const T = {
    title: ['Display settings', 'Ajustes de pantalla', '화면 설정', '显示设置'],
    text: ['Text size', 'Tamaño del texto', '글자 크기', '文字大小'],
    text_p: ['Applies to the main site and the games.', 'Se aplica al sitio principal y a los juegos.', '메인 사이트와 게임에 모두 적용돼요.', '适用于主站和游戏。'],
    contrast: ['Contrast', 'Contraste', '대비', '对比度'],
    contrast_p: ['Higher contrast uses plain black and white with solid outlines.', 'Más contraste usa blanco y negro con bordes marcados.', '높은 대비는 흑백과 뚜렷한 테두리를 사용해요.', '高对比度使用纯黑白配色和清晰边框。'],
    theme: ['Light or dark', 'Claro u oscuro', '밝게 또는 어둡게', '浅色或深色'],
    theme_p: ['Slug College always uses its light look.', 'Slug College siempre usa su aspecto claro.', 'Slug College는 항상 밝은 화면이에요.', 'Slug College 始终为浅色外观。'],
    motion: ['Motion', 'Movimiento', '움직임', '动效'],
    motion_p: ['Reduced motion stops animations and smooth scrolling.', 'Menos movimiento detiene las animaciones y el desplazamiento suave.', '움직임을 줄이면 애니메이션과 부드러운 스크롤이 멈춰요.', '减少动效会停止动画和平滑滚动。'],
    font: ['Easier-to-read font', 'Letra más fácil de leer', '읽기 쉬운 글꼴', '易读字体'],
    font_p: ['Atkinson Hyperlegible, made for low vision, with more space between letters and lines.', 'Atkinson Hyperlegible, creada para baja visión, con más espacio entre letras y líneas.', '저시력 사용자를 위한 Atkinson Hyperlegible 글꼴(영문)과 더 넓은 자간·행간을 써요.', '为低视力设计的 Atkinson Hyperlegible 字体（西文），并加大字距和行距。'],
    links: ['Underline every link', 'Subrayar todos los enlaces', '모든 링크에 밑줄', '所有链接加下划线'],
    links_p: ['Makes links easier to spot without relying on color.', 'Ayuda a ver los enlaces sin depender del color.', '색에 의존하지 않고 링크를 쉽게 찾을 수 있어요.', '不依赖颜色也能看清链接。'],
    auto: ['Match my device', 'Igual que mi dispositivo', '기기 설정 따르기', '跟随设备'],
    more: ['Higher', 'Más alto', '높게', '更高'], light: ['Light', 'Claro', '밝게', '浅色'], dark: ['Dark', 'Oscuro', '어둡게', '深色'],
    reduce: ['Reduced', 'Menos', '줄이기', '减少'], on: ['On', 'Activado', '켜기', '开'], off: ['Off', 'Desactivado', '끄기', '关'],
    reset: ['Reset display settings', 'Restablecer ajustes', '화면 설정 초기화', '重置显示设置'],
    reset_done: ['Display settings reset', 'Ajustes restablecidos', '화면 설정을 초기화했어요', '显示设置已重置'],
    pv: ['Shared-computer mode', 'Modo de computadora compartida', '공용 컴퓨터 모드', '共用电脑模式'],
    pv_p: ['For library and lab computers. Your plan, numbers and games stay in this tab only. Press "End and clear" in the yellow bar when you finish. Closing the tab also clears them, but some browsers can reopen a closed tab. Links you open in a new tab aren\'t covered.',
      'Para computadoras de la biblioteca o el laboratorio. Tu plan, tus números y tus juegos se quedan solo en esta pestaña. Al terminar, pulsa "Terminar y borrar" en la barra amarilla. Cerrar la pestaña también los borra, pero algunos navegadores pueden volver a abrirla. No cubre los enlaces que abras en otra pestaña.',
      '도서관이나 컴퓨터실에서 쓰세요. 계획, 숫자, 게임이 이 탭에만 남아요. 다 쓰면 노란 막대의 "끝내고 지우기"를 누르세요. 탭을 닫아도 지워지지만, 닫은 탭을 다시 여는 브라우저도 있어요. 새 탭에서 연 링크에는 적용되지 않아요.',
      '适用于图书馆和机房电脑。你的计划、数字和游戏只保留在此标签页中。用完后请点击黄色栏中的“结束并清除”。关闭标签页也会清除，但有些浏览器可以重新打开已关闭的标签页。在新标签页中打开的链接不受此模式保护。'],
    pv_on: ['Turn on', 'Activar', '켜기', '开启'], pv_off: ['End and clear', 'Terminar y borrar', '끝내고 지우기', '结束并清除'],
    sv: ['What is saved here', 'Qué hay guardado aquí', '여기에 저장된 것', '此处保存的内容'],
    sv_p: ['Everything Slugonomics has saved in this browser. Erase one part or download a copy.', 'Todo lo que Slugonomics ha guardado en este navegador. Borra una parte o descarga una copia.', 'Slugonomics가 이 브라우저에 저장한 모든 것이에요. 일부만 지우거나 사본을 내려받을 수 있어요.', 'Slugonomics 在此浏览器中保存的全部内容。你可以只删除一部分，或下载副本。'],
    sv_none: ['Nothing is saved in this browser right now.', 'No hay nada guardado en este navegador.', '지금 이 브라우저에 저장된 것이 없어요.', '此浏览器目前没有保存任何内容。'],
    dl: ['Download my data', 'Descargar mis datos', '내 데이터 내려받기', '下载我的数据'],
    dl_done: ['Saved to your downloads. The file is not encrypted.', 'Guardado en tus descargas. El archivo no está cifrado.', '다운로드 폴더에 저장했어요. 파일은 암호화되지 않아요.', '已保存到下载文件夹。文件未加密。'],
    er: ['Erase', 'Borrar', '지우기', '删除'], er_sure: ['Erase for good?', '¿Borrar para siempre?', '완전히 지울까요?', '永久删除？'],
    er_done: [n => `Erased: ${n}`, n => `Borrado: ${n}`, n => `지웠어요: ${n}`, n => `已删除：${n}`]
  };
  // Order matters: the first group whose test matches owns the key.
  const GROUPS = [
    { id: 'real', test: k => /^(slug|sc)Real_/.test(k), n: ['Your real numbers from the simulators', 'Tus números reales de los simuladores', '시뮬레이터에 입력한 실제 금액', '你在模拟器中输入的真实数字'], d: ['Aid, rent, pay and debts you typed in', 'Ayuda, renta, sueldo y deudas que escribiste', '입력한 지원금, 월세, 급여, 빚', '你填写的助学金、房租、工资和债务'] },
    { id: 'plan', test: k => k === 'slugo:state', n: ['My plan, decisions and checkup', 'Mi plan, decisiones y chequeo', '내 계획, 결정, 진단', '我的计划、决定和自测'], d: ['Includes saved calculator results', 'Incluye resultados guardados de las calculadoras', '저장한 계산기 결과 포함', '包括已保存的计算器结果'] },
    { id: 'share', test: k => /^slugShare\./.test(k), n: ['Sharing choice and anonymous code', 'Elección de compartir y código anónimo', '공유 선택과 익명 코드', '分享选择和匿名代码'], d: ['Erasing this removes the code you need for a deletion request', 'Si lo borras, pierdes el código para pedir que borremos resultados', '지우면 삭제 요청에 필요한 코드도 사라져요', '删除后将失去申请删除结果所需的代码'] },
    { id: 'games', test: k => /^(slug[A-Z]|sc[A-Z]|slugo:onhold)/.test(k), n: ['Games', 'Juegos', '게임', '游戏'], d: ['Profiles, saved games, quiz answers and scores', 'Perfiles, partidas, respuestas y puntajes', '프로필, 저장한 게임, 퀴즈 답, 점수', '档案、存档、测验答案和分数'] },
    { id: 'prefs', test: () => true, n: ['Language, display settings and watched videos', 'Idioma, ajustes de pantalla y videos vistos', '언어, 화면 설정, 본 영상', '语言、显示设置和已看视频'], d: ['', '', '', ''] }
  ];
  const s = (a, ...x) => { const i = Math.max(0, ['en', 'es', 'ko', 'zh'].indexOf(LANG)), v = a[i]; return typeof v === 'function' ? v(...x) : v; };
  const w = (k, ...x) => s(T[k], ...x);
  const P = () => window.SlugPrefs;

  function display(el) {
    if (!el || !P()) return;
    const seg = (k, opts) => `<div class="setrow"><div><h3 id="ds-${k}">${w(k)}</h3>${T[k + '_p'] ? `<p>${w(k + '_p')}</p>` : ''}</div>
  <div class="setseg" role="radiogroup" aria-labelledby="ds-${k}">${opts.map(([v, l]) => { const on = P().get(k) === v; return `<button type="button" role="radio" data-set="${k}" data-val="${v}" aria-checked="${on}" tabindex="${on ? 0 : -1}">${l}</button>`; }).join('')}</div></div>`;
    el.innerHTML = seg('text', P().options.text.map(v => [v, v + '%'])) + seg('contrast', [['auto', w('auto')], ['more', w('more')]])
      + seg('theme', [['auto', w('auto')], ['light', w('light')], ['dark', w('dark')]]) + seg('motion', [['auto', w('auto')], ['reduce', w('reduce')]])
      + seg('font', [[false, w('off')], [true, w('on')]]) + seg('links', [[false, w('off')], [true, w('on')]])
      + `<div class="setrow"><div></div><button type="button" class="btn line sm" id="ds-reset">${w('reset')}</button></div>`;
    el.querySelectorAll('[role=radiogroup]').forEach(g => {
      const bs = [...g.children];
      const pick = b => { const v = b.dataset.val; P().set(b.dataset.set, v === 'true' ? true : v === 'false' ? false : v); bs.forEach(x => { x.setAttribute('aria-checked', x === b); x.tabIndex = x === b ? 0 : -1; }); b.focus(); if (typeof fitNav === 'function') fitNav(); };
      bs.forEach((b, i) => {
        b.onclick = () => pick(b);
        b.onkeydown = e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); pick(bs[(i + d + bs.length) % bs.length]); };
      });
    });
    el.querySelector('#ds-reset').onclick = () => { P().reset(); display(el); el.querySelector('#ds-reset').focus(); toast(w('reset_done')); };
  }

  function privacy(el, changed) {
    if (!el || !P()) return;
    const keys = P().keys(), own = {}; keys.forEach(k => { const g = GROUPS.find(x => x.test(k)); (own[g.id] = own[g.id] || []).push(k); });
    const on = P().isPrivate(), rows = GROUPS.filter(g => own[g.id]);
    el.innerHTML = `<div class="setrow"><div><h3>${w('pv')}</h3><p>${w('pv_p')}</p></div><button type="button" class="btn ${on ? 'line' : 'slug'} sm" id="pv-toggle">${w(on ? 'pv_off' : 'pv_on')}</button></div>
 <div class="setrow"><div><h3>${w('sv')}</h3><p>${rows.length ? w('sv_p') : w('sv_none')}</p></div>${rows.length ? `<button type="button" class="btn line sm" id="sv-dl">${w('dl')}</button>` : '<span></span>'}
  ${rows.length ? `<ul class="savedlist">${rows.map(g => `<li><span><b>${s(g.n)}</b>${s(g.d) ? `<small>${s(g.d)}</small>` : ''}</span><button type="button" class="btn line sm" data-er="${g.id}" aria-label="${esc(w('er') + ': ' + s(g.n))}">${w('er')}</button></li>`).join('')}</ul>` : ''}</div>`;
    el.querySelector('#pv-toggle').onclick = () => { if (on) P().endPrivate(); else P().startPrivate(); location.reload(); };
    const dl = el.querySelector('#sv-dl');
    if (dl) dl.onclick = () => {
      const a = document.createElement('a'), u = URL.createObjectURL(new Blob([JSON.stringify(P().exportAll(), null, 2)], { type: 'application/json' }));
      a.href = u; a.download = 'slugonomics-my-data.json'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000); toast(w('dl_done'));
    };
    el.querySelectorAll('[data-er]').forEach(b => b.onclick = () => {
      const g = GROUPS.find(x => x.id === b.dataset.er), set = new Set(own[g.id]);
      if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = w('er_sure'); b.setAttribute('aria-label', w('er_sure') + ' ' + s(g.n)); b.classList.replace('line', 'danger'); return; }
      P().erase(k => set.has(k)); changed(); toast(w('er_done', s(g.n)));
      const next = document.querySelector('#pcmore [data-er]') || document.querySelector('#pv-toggle'); if (next) next.focus();
    });
  }
  window.SlugPanels = { title: () => w('title'), display, privacy };
})();
