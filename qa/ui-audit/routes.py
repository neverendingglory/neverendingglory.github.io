CARD='.rooms63 .lab-tool-card-btn76[data-tool="Backing cards"]'
HEADER='.rooms63 [data-tool="Header cards"]'
OFUDA='.rooms63 [data-tool="Ofuda & Senjafuda"]'
BOX='.rooms63 [data-tool="Box dielines"]'
FACE='#backingStudio [data-face='

PRINT_TOOLS = {
    'Print check': '#btnProdPrintCheck',
    'Print run': '#btnProdPrintRun',
    'ICC proof': '#btnProdPrintProof',
}


def routes(w,LAB,ST,PROD,MENU,VIEW,HEADER,OFUDA,EXPORT):
    def button(label):return 'button:visible:text-is("'+label+'")'
    search = ([MENU] if w == 390 else []) + ['#btnLabSearch']
    reverse = [ST, '#btnModeStickerBack', 'visible #reverseInspector #sUraInfoMode']
    box = [LAB, BOX]
    def tool(name):
        if name in PRINT_TOOLS:
            return [PROD, PRINT_TOOLS[name]]
        if name == 'Search':
            return search
        if name == 'History':
            return [*search, '#inpFinderQuery=fill:History', '#finderResults button:has-text("History")']
        return [LAB,f'.rooms63 [data-tool="{name}"]']
    for name in ('Search', 'History', *PRINT_TOOLS):
        yield ('production-' if name in PRINT_TOOLS else 'lab-') + name.replace(' ', '-'), tool(name)
    def nav(count):return [f'.studio-section-nav:visible button:nth-child({i})' for i in range(1,count+1)]
    yield 'header-tabs',[LAB,HEADER,*['#studio42 nav '+button(t) for t in ['Size','Front','Back','Print']],*['#face44=>'+v for v in ['folded-back','flat','fold-check','bag-mockup','spot-plate','folded-front']],'#btnNudgeHeader42','#btnNudgeHeader42','#btnCheckFolded42','#btnBagMockup42','#done42']
    yield 'sections-seal',[ST,'#btnModeKit','#studioTools','[data-stab=border]',*nav(6),'[data-stab=text]','visible #typoLiveSeal75 svg','#labClose','[data-stab=colors]',*nav(6)]
    yield 'sections-card',[LAB,CARD,*nav(4),FACE+'front]',FACE+'back]',*nav(6),'#backingStudio [data-done]',HEADER,*['#studio42 nav '+button(t) for t in ('Size','Front','Back','Print','Front')]]
    yield 'asset-library',[MENU,'#btnMenuAssetLib89',*['[data-atab89='+t+']' for t in 'logos borders crests patterns palettes materials artwork'.split()],'#btnAssetLibClose89']
    yield 'present',[VIEW,'#btnOpenPresent79','[data-pview=card]','#btnPresFlip79','[data-pview=suite]','[data-pview=packaging]','#chkPresBrand79','[data-pview=seal]','#btnPresClose79']
    yield 'wizard',[EXPORT,'#btnOpenExportWizard',*[s for t in ['promo','kit','proof','gang','seal'] for s in ['[data-wiz-dest='+t+']','#wizNext94','#wizNext94','[data-wstep="0"]']],'#wizClose94']
    yield 'context',[ST,'#lblStickerModeBtn','.specimen-mount:visible=right','#stageContextMenu button:visible','esc',LAB,CARD,FACE+'front]','#backingStudio [data-side=front]=right','esc']
    yield 'art',['#createStepNav button[data-step="1"]','#simpleTitle20=fill','#inpCreateJpName=fill','#inpCreateSeriesName=fill','#btnMainUndo','#btnMainRedo','summary:visible:has-text("Adjust artwork")','#btnChooseStarter','esc']
    yield 'details', [
        '#createStepNav button[data-step="2"]', 'visible #simpleGuide',
        'visible #previewMount [data-product-kind=sticker-back] svg',
        *['#simpleGuide [data-layout='+mode+']' for mode in ('rumour','stats','lore')],
        '#simpleGuide .guide-full', 'visible #fieldGuide43 #guideMode46', '#cancelGuide43',
        'focus #simpleGuide .guide-full', '#workspaceTabs [data-workspace=Finish]',
        *['visible #'+name for name in ('createPairZip','btnDownloadSticker','createBackPng','btnCreateTransparent')],
    ]
    yield 'reverse-draft', [
        *reverse, '#sUraInfoMode=>lore', '#sUraLore=fill', 'rendered Haku QA',
        '#sUraInfoMode=>', 'visible #uraHelp', '#sUraInfoMode=>lore',
        'value #sUraLore Haku QA', 'rendered Haku QA',
    ]
    yield 'looks',['#next128','#prev128','#createBgPills [data-bg=holo]',('#foilSamples97 button[aria-pressed=false]:visible' if w>=1200 else '#selCreateFoil=select'),*(['#createStepNav [data-step="3"]'] if w>=1200 else []),('#borderSamples99 button[aria-pressed=false]:visible' if w>=1200 else '#selCreateBorder99=select'),'#createStepNav button:first-child','#btnBrowseCollections','#labClose']
    yield 'settings',[MENU,*[f'[data-{k}={v}]' for k,values in [('density','compact comfortable standard'),('text-size','small large default')] for v in values.split()],'esc']
    for lang in (['en','ja'] if w in [390,1440] else ['en']):
        yield 'themes-'+lang,['#selStudioLang=>'+lang,*[s for t in ['shiro','sumi','aizome','washi'] for s in ['?'+MENU,'[data-theme-pick='+t+']','esc']]]
    yield 'production-panels',[PROD,'#prodOutputSettings > summary','#prodPrintEduCard41 > summary','#prodPackagingTools > summary']
    yield 'prod-btnProdBoxStudio', [*box,'esc']
    yield 'prod-btnOpenCalibrate11', [PROD,'#btnOpenCalibrate11','esc']
    yield 'prod-preflight', [PROD,'#btnProdPreflight','esc']
    yield 'open-btnBrowseCollections', ['#btnBrowseCollections','esc']
    if w >= 460:
        yield 'open-btnAutosaveStatus', ['#btnAutosaveStatus','esc']
    yield 'shelf', [ST,*([MENU] if w==390 else []),'#shelf90','#drawer90 nav '+button('Favourites'),'#drawer90 nav '+button('Recent'),'esc']
    yield 'character-tabs',[*tool('Builder'),*[button(t) for t in ['Body','Eyes','Nose','Gear & FX','Move & Size','Part Colour','Encyclopaedia','Library']],'#btnCharSaveActive86','#selCharSort86=select']
    yield 'borders-detail',[*tool('Borders'),'.sb-inspect-btn4235:visible','#specNext4235','#specCancel4235','.materialExtras summary','#btnOpenSashikoStudio37','esc']
    yield 'patterns',[*tool('Surfaces'),'summary:has-text("Pattern Sample Book")','.sb-inspect-btn4235:visible','#specCancel4235','#btnOpenSashikoFromSurfaces37','esc']
    yield 'header-catalogue', [LAB,HEADER,'#studio42 .template-toggle42','#headerCatalogue','visible #catalogue87','#catClose87','#done42']
    yield 'ofuda-formats', [
        LAB,OFUDA,*(['#ofudaExportToggle'] if w<=760 else []),
        *['visible #ofudaExp'+fmt+'Btn' for fmt in ('Png','Svg','Pdf','Psd','Gang')],
        *(['esc','focus #ofudaExportToggle'] if w<=760 else []),
        '#ofudaDoneBtn','visible '+OFUDA,
    ]
    yield 'historical',[LAB,HEADER,'#studio42 .template-toggle42','#btnHeaderHistPackaging42','esc']
    yield 'ofuda-catalogue',[LAB,OFUDA,'#osText=fill','#osStamp=fill','#ofudaStudioModal .template-toggle42','#ofudaCatalogue','esc']
    yield 'collector',[VIEW,'#btnCollectorDisplay42','esc']
    yield 'view-options',[ST,*[s for t in [*(['btnToggleRulers','btnCmykProof'] if w>390 else []),'btnToggleHandles','btnToggleSnapGuides','btnLockArtwork','btnFocusStage'] for s in ['?'+VIEW,'#'+t]],'esc']


    yield 'batch-import',[ST,*([MENU] if w==390 else []),'#btnSeriesMenu','#btnBatchImport','esc']
    yield 'field-guide',[*reverse,'#btnFieldGuide43','#batchGuide49','#backSeries49','esc']
    yield 'project-views',[MENU,'#btnProjects','#btnProjectsListView','#btnProjScopeFav72','#btnProjScopeRecent72','#btnProjScopeAll72','#btnProjectsGalleryView','#btnOpenProjectSnapshots','esc']
    yield 'seal-grid',[ST,'#lblStickerModeBtn','#btnStickerCompare','#btnStickerGrid','#btnStickerSingle',*(['#btnExpandStage','esc'] if w==390 else [])]
    yield 'studio-tools',[ST,'#studioTools','#btnStudioAdv91','#btnStudioCollapseAll88','#btnStudioExpandAll88','#inpStudioFilter88=fill','#studioPins','#btnEditPins','esc']
    yield 'art-draft', [
        *tool('Artwork'),'fixture #artImportFile','visible #labUse:enabled',
        '#labArtCleanup summary','#artBackground=>white','#labDepth=>paint','#labCanvas',
        '#artBefore','#artBefore','#labClose',*tool('Artwork'),'value #labDepth paint',
        '#labArtCleanup summary','value #artBackground white','#traceOptions summary',
        'visible #labSvg:disabled','#labTrace','visible #labSvg:enabled',
        '#discardArt','#studioDialogOk',
    ]
    if w == 390:
        yield 'phone-editor-bar', [
            ST,'#mobileSheetHandle','visible body[data-mobile-sheet=expanded] #studioTools',
            '#toggleLayers98','visible #layerArt98','#studioTools','visible #btnStudioExpandAll88',
            'visible #toggleLayers98[aria-expanded=false]','#studioTools',
            '#mobileSheetHandle','visible body[data-mobile-sheet=compact] #toggleLayers98',
            '#mobileSheetHandle','visible body[data-mobile-sheet=balanced] #stickerTabsNav',
            '#btnModeStickerBack','visible #reverseInspector','#mobileSheetHandle',
            'visible body[data-mobile-sheet=expanded] #reverseInspector'
        ]
    yield 'seal-editor-return', [
        '#createStepNav button[data-step="1"]','[data-seal-tool="Name lettering"]',
        'visible #typoLiveSeal75 svg','#labClose','visible #nameSamples',
        '#createStepNav button[data-step="2"]','[data-seal-tool="Seal back"]',
        'visible #reverseInspector','#sealEditorDone','visible #simpleGuide',
        LAB,'.rooms63 [data-tool="Printed background"]','visible #stab-background',
        '#sealEditorDone','visible #simpleGuide'
    ]
    yield 'create-choices', [
        *([] if w>=1200 else ['#shapeOptions summary']),'#shapeSamples [data-value=circle]',
        'visible #shapeSamples [data-value=circle][aria-pressed=true]',
        '#createStepNav button[data-step="1"]','#simpleTitle20=fill',
        '#nameSamples button:last-child','#nameSamples button:first-child',
        '#nameSamples button:nth-child(4)','visible #nameSamples button:nth-child(4)[aria-pressed=true]',
        '#browseTitleFonts','visible #letteringBrowser[open]','#letteringBrowser header button',
        '#workspaceTabs [data-workspace=Finish]','#createSealSize=>52','value #selStickerMm 52',
        '#createRefine','.rooms63 .room-tools-list76 [data-tool="Lettering"]','#btnOpenTypoStudio75',
        '#typoTreatmentsGrid75 [data-treatment=gold-relief]','#btnTypoApply75','value #sTitleFill gold',
        '#workspaceTabs [data-workspace=Create]','#createStepNav button[data-step="1"]','visible #nameSamples',
        ST,'[data-stab=border]','#borderCornersJump','#cornerDraftSamples button:nth-child(3)',
        'visible #cornerDraftSamples button:nth-child(3)[aria-pressed=true]','#cornerDraftCancel'
    ]
    yield 'sticker-controls', [
        ST,'[data-stab=text]','#inpTypoSub75=fill','#btnTypoApply75','[data-stab=border]',
        '#studioSeal [aria-expanded=false].folio-collapse-btn','visible #sCrestMode',
        '#studioSeal [aria-expanded=true].folio-collapse-btn',
        '#studioInks .folio-collapse-btn','visible #sGold','visible #sAccent',
        '[data-stab=background]','[data-choice-for=sCenterFillMode]',
        '#stab-background details[open] .choiceGrid button:nth-child(2)',
        'visible [data-choice-for=sCenterFillMode][data-selected=wash]',
        '[data-choice-for=sStarburstMode]','#stab-background details[open] .choiceGrid button:nth-child(2)',
        'visible #sStarburstOp','[data-stab=shape]','#shapeJump','#shapeSamples [data-value=circle]',
        'visible #shapeSamples [data-value=circle][aria-pressed=true]'
    ]
    yield 'artwork-placement', [
        *tool('Artwork'),'visible #labScale','#labScale=key','#labArtX=key','#labArtY=key',
        '#labArtRot=key','#labFlip','#labPositionReset','#labArtCleanup summary',
        '#artBackground=>white','visible #labArtBgTol','#labArtCleanup summary',
        '#labGrade summary','#labArtHue=key','#labGradeReset','#labGrade summary',
        '#labOutline summary','#labWhiteOutline','value #labArtOutW 12',
        '#labOutline summary','visible #labTouchup','#labUse',
    ]
    yield 'art-editor',[*tool('Artwork'),'#labTouchup','esc']
    yield 'art-adjust',['#createStepNav button[data-step="1"]','.seal-adjust:visible summary','@.seal-adjust:visible']
    for name,ctrl in [('Foil','btnFoilEditor48'),('Colourways','btnJpColourStudio74'),('Colourways','btnVinylSim47'),('Lettering','btnOpenTypoStudio75'),('Borders','btnOpenPatternEncyclopaedia40'),('Releases','btnOpenCoordSuite50'),('Print check','btnPrintCheckEdu41'),('Foil','custom21')]:
        yield 'nested-'+ctrl,[*tool(name),*(['.materialExtras summary'] if name in ('Foil','Borders') else ['#colourOptions summary'] if name=='Colourways' else []),'#'+ctrl,'@#pressLab,dialog[open]','esc']
    yield 'preflight-return', [
        PROD, '#btnProdExportWizard','[data-wiz-dest=gang]','#wizNext94',
        '#wizFullPreflight94','#btnClosePreflight','focus #wizFullPreflight94',
        'visible #wizDuplexChk94','#wizPrev94','visible [data-wiz-dest=gang][aria-pressed=true]','#wizClose94',
    ]
    for t in ('border','text','colors','shape','background'):
        yield 'fields-'+t,[ST,f'[data-stab={t}]','@#stab-'+t]
    for t in ('style','front','back'):
        yield 'fields-'+t,[LAB,CARD,FACE+t+']','@#ctab-'+t]
    yield 'fields-header',[LAB,HEADER,'@#studio42']
    yield 'fields-export',[EXPORT,'@#menuExportPopover']
    yield 'fields-cexport',[EXPORT,'@#menuExportPopover']
    for t in 'Artwork|Bag Studio|Builder|Card fit|Collections|Colourways|Compare foils|Crests|Cuts|Foil|Hanko|History|ICC proof|Layers|Layout check|Lettering|Light table|Mockups|Print check|Print run|Rarity|Releases|Series names|Sticker album|Surfaces|Templates|Vintage print'.split('|'):
        yield 'fields-'+t.replace(' ','-'),[*tool(t),'@#pressLab']

    yield 'box-preview',[*box,'#boxView3d99','#boxViewFlat99','#boxGuidesChk99','#boxBleedChk99','#bxPreset99=select','#bxStock99=select','#bxWindow99','#bxOfudaGuide99','#bxPattern99','#boxDoneBtn99']
    yield 'project-tabs',[MENU,'#btnProjects',*[button(s) for s in ['Branding Profiles','Portable Styles','Collection Wall','Projects']],'#inpNewProjectName=fill','#btnSaveProjectAs','esc']
    yield 'ink-filters',[ST,'#btnModeKit','[data-stab=colors]','#studioInkLibrary','#star86','#family86=select','#bright86=select','#sat86=select',*['dialog[open] '+button(s) for s in ['Classics','Favourites','Recent','Pairs','Combinations','All inks']],'#query86=fill','#cancel86']
    yield 'catalogue-views',['#btnBrowseCollections','#collectionActions=>catalogue','#catNext87','#catPrev87','#catCompare87',*['dialog[open] '+button(s) for s in ['Full kit','Front','Back','Seal']],'#catClose87']
    yield 'calibration',[PROD,'#btnOpenCalibrate11','#rngCalDpi=key','#btnResetCalDpi','#btnCloseCalibrate']
    yield 'preflight-detail',[PROD,'#btnProdPreflight','.preflight-edu-chip41:visible','#btnClosePrintEdu41','#selPreflightFilter=select','#btnClosePreflight']
    yield 'guide-chapters',[*tool('Print check'),'#btnPrintCheckEdu41',*['.pe41-nav-btn >> nth='+str(i) for i in range(10)],'esc']
    yield 'photo-tools',[*tool('Artwork'),'#labTouchup',*['.ed-tool >> nth='+str(i) for i in [1,2,3,4,5,0]],'#edSize=key','#btnEdSoftBrush','#btnEdZoomIn','#btnEdZoomOut','#btnEdZoom100','#btnEdZoomFit','#btnEdToggleChecker','#btnEdCompareOrig','#btnCloseArtEditor']
    yield 'tour',[MENU,'#btnOpenQuickTour','#btnTourNext','#btnTourPrev','#btnTourNext','#btnTourNext','#btnTourNext','#btnTourSkip']
    yield 'guide-profile',[*reverse,'#btnFieldGuide43','#analyseGuide43','summary:visible:has-text("Ecology")','#langGuide43=select','#voiceGuide50=select','#moreGuide43','#guideMode46=select','#powerGuide58=select','#guideReroll47','#cancelGuide43']
    yield 'historical-faces',[LAB,OFUDA,'#ofudaStudioModal .template-toggle42','#btnOfudaHistPackaging42',*['dialog[open] '+button(s) for s in ['Seal Front','Seal Back','Backing Card','Header Card','Ofuda']],'#chkHistPkgBefore42','#btnHistPkgCancel42']
    yield 'sashiko-controls',[*tool('Surfaces'),'#btnOpenSashikoFromSurfaces37','@#pressLab','#btnSashBack37']
    yield 'proof-before',[*tool('Collections'),'#btnProofBefore','#btnProofAfter','#selCollectionCompare=select']
    yield 'seal-conditional',[ST,'[data-stab=border]','#sKanjiText=fill','#sKanjiFont=select','#sKanjiThick=key','#boxKanji summary']
    yield 'card-conditional',[LAB,CARD,FACE+'front]','#cHeadEmblem=select',FACE+'back]','#cBackLore=fill','#backingStudio [data-done]',HEADER,'#studio42 nav '+button('Back'),'#studio42 [data-key=hcBackLayout]=>caution','#studio42 [data-key=hcAgeNote]=fill','#studio42 [data-key=hcCautionBody]=fill']
    yield 'print-options',[EXPORT,'#btnOpenExportWizard','[data-wiz-dest=gang]','#wizNext94','#wizBleedChk94','#wizDuplexChk94','#wizPrev94','#wizClose94']
    yield 'ofuda-guides',[LAB,OFUDA,'#ofudaShowGuides','#ofudaShowBleed','#btnShuffleOfudaStudio','#ofudaPreviewStage=right','#ofudaDoneBtn','visible '+OFUDA]
    yield 'phone-return' if w<=768 else 'desk-return',[ST,'#btnModeKit','#studioTools','[data-stab=colors]',nav(6)[4],'[data-stab=border]',nav(6)[0]]


    yield 'font-change',[LAB,HEADER,'#studio42 nav '+button('Front'),'#studio42 select[data-key=hcFont42]=select','#studio42 nav '+button('Size'),'#studio42 nav '+button('Front')]

    yield 'kit-previews',[LAB,HEADER,*['#face44=>'+v for v in ('flat','folded-front','folded-back','fold-check')]]
    yield 'batch-sample',[ST,*([MENU] if w==390 else []),'#btnSeriesMenu','#btnBatchImport','#btnBatchSample','#chkBatchReplace','#btnCloseBatchModal']
    yield 'character-upload',[*tool('Character library'),'[data-room84=upload]','fixture #upload84 input[type=file]',
        '#uploadDestination86=>library','#upload84 button:enabled','visible #charProfileDrawer86']
    yield 'fixture-mockup',[*tool('Mockups'),'fixture #photo20']
    yield 'fixture-foil',[*tool('Foil'),'.materialExtras summary','#custom21','fixture #tileFile21']
    yield 'fixture-bag',[*tool('Bag Studio'),'fixture #photo25','fixture #photoBack25','#btnBagFlip3d']
    yield 'header-brand',[LAB,HEADER,'#btnBagMockup42','#btnFlipBag42','#btnBagStudioJump42']
    yield 'styles',[ST,'#btnLayoutBand','#btnLayoutRails','[data-stab=colors]','#btnFlipHeadX','#btnResetHeadPos','#artOutline summary','#btnAutoWhiteOutline','#btnSampleHeadColors','#btnOpenJpColourStudio74','#btnExtractActiveArt74','#btnBackCol74']
    yield 'layer-tools',[*tool('Layers'),'#add21','#btnLayerUndo82','#btnLayerRedo82','#add34','#fullscreen21','esc']
    yield 'lab-favourites',[*tool('Foil'),'#btnLabFavTool76','.sb-inspect-btn4235:visible','#specFav4235','#specCompare4235','#specClose4235','.materialExtras summary','#labGlare=key','#labReset76','#labCancel76']
    yield 'builder-variants',[*tool('Builder'),'#btnCcChibiToggle95','#mutate20','#ccUndo56','#ccRedo56','#ccOutput summary','#ccBatch4Btn56']
    yield 'quick-start',['#btnShuffleStyle','#btnMainUndo','#createStepNav button[data-step="1"]','#btnCreateAutoFit','#btnCreateAutoMatch','#btnChooseStarter','[data-room84=builder]','visible #ccThumbGrid95']
    yield 'stage-hover',['#lblStickerModeBtn','~.specimen-mount:visible',*([VIEW,'~#btnZoomIn','esc'] if w<=760 else ['~#btnZoomIn']),'~#btnHeaderExport','~[data-workspace=Lab]']
    yield 'projects-saved',[MENU,'#btnProjects','#inpNewProjectName=fill','#btnSaveProjectAs','#btnCloseProjects',MENU,'#btnProjects','#inpProjectFilter=fill','#btnCloseProjects']
    yield 'series-dup',[ST,*([MENU] if w==390 else []),'#btnSeriesMenu','#btnDupCard','#lblStickerModeBtn','#btnStickerCompare','#btnStickerGrid','#btnStickerSingle']


    yield 'focus-tools',[ST,'?'+VIEW,'#btnFocusStage','#btnPresentActual71','#btnPresentFit71','#btnPresentShowcase79','#btnPresAutoTilt79','#selPresBackdrop79=select','#selPresExportFmt79=select','#btnPresClose79','esc']
    yield 'character-index',[*tool('Character library'),button('Encyclopaedia'),'@#pressLab']
    yield 'type-edit',['#lblStickerModeBtn','.specimen-mount:visible=right','#stageContextMenu button:visible','#simpleTitle20=fill','esc']
    yield 'finder',[*tool('Search'),'#inpFinderQuery=fill','esc']
    yield 'source-library',[MENU,'#btnMenuAssetLib89','#btnAssetFavOnly89','#btnAssetFavOnly89','[data-atab89=borders]','#assetLibGrid89 button[data-aval89="seigaiha"]','esc']
    yield 'bag-finishes',[LAB,HEADER,'#btnBagMockup42',*['#studio42 '+button(s) for s in ['Frosted','Tinted','Clear']],'#done42']
    yield 'history-version',[*tool('History'),'#versionName89=fill','#snap21','esc']
    yield 'print-quantities',[*tool('Print run'),'#btnRunRarityMix83','#btnRunFillSpares83','[data-rqty="25"]','#runNextSheet83','#runPrevSheet83']
    yield 'template-save',[*tool('Templates'),'#templateSave summary','#tplName58=fill','#btnSaveTpl58','#tplSearch58=fill']


    context='.specimen-mount:visible=right'
    yield 'menu-card-back',[LAB,CARD,FACE+'front]',FACE+'back]','#backingStudio [data-side=back]=right','esc']
    yield 'menu-liner',['#lblStickerModeBtn','#btnModeStickerBack',context,'#stageContextMenu button:text-is("Cycle liner stock")',context,'#stageContextMenu button:visible','esc']
    yield 'menu-header',[LAB,HEADER,'#face44=>flat','#art42=right','esc']
    yield 'menu-kit',['#btnModeKit',context,'esc']
    yield 'quick-canvas',['#lblStickerModeBtn','canvas-title','esc']
    yield 'plate-controls',[LAB,CARD,FACE+'style]','#btnCardScopeIndependent','#btnCardScopeShared','#backingStudio [data-done]','#labClose',ST,'#btnModeKit','[data-stab=colors]','#btnAddHeadSlot']
