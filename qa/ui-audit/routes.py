def routes(w,LAB,ST,PROD,MENU,VIEW,HEADER,OFUDA,EXPORT):
    def button(label):return 'button:visible:text-is("'+label+'")'
    def tool(name):return [LAB,f'.rooms63 [data-tool="{name}"]']
    def nav(count):return [f'.studio-section-nav:visible button:nth-child({i})' for i in range(1,count+1)]
    yield 'header-tabs',[HEADER,*['#studio42 nav '+button(t) for t in ['Size','Front','Back','Print']],*['#face44=>'+v for v in ['folded-back','flat','fold-check','bag-mockup','spot-plate','folded-front']],'#btnNudgeHeader42','#btnNudgeHeader42','#btnCheckFolded42','#btnBagMockup42','#done42']
    yield 'sections-seal',[ST,'#btnModeKit','#studioTools','[data-stab=border]',*nav(6),'[data-stab=text]',*nav(6),'[data-stab=colors]',*nav(6)]
    yield 'sections-card',[ST,'#btnModeSpread','#studioTools','[data-ctab=style]',*nav(4),'[data-ctab=front]','[data-ctab=back]',*nav(6),'[data-ctab=header]',*nav(5)]
    yield 'asset-library',[MENU,'#btnMenuAssetLib89',*['[data-atab89='+t+']' for t in 'logos borders crests patterns palettes materials artwork'.split()],'#btnAssetLibClose89']
    yield 'present',[VIEW,'#btnOpenPresent79','[data-pview=card]','#btnPresFlip79','[data-pview=suite]','[data-pview=packaging]','#chkPresBrand79','[data-pview=seal]','#btnPresClose79']
    yield 'wizard',[EXPORT,'#btnOpenExportWizard',*[s for t in ['promo','kit','proof','gang','seal'] for s in ['[data-wiz-dest='+t+']','#wizNext94','#wizNext94','[data-wstep="0"]']],'#wizClose94']
    yield 'context',['#lblStickerModeBtn','.specimen-mount:visible=right','#stageContextMenu button:visible','esc','#btnModeCardFront','.specimen-mount:visible=right','esc']
    yield 'art',['#createStepNav button:nth-child(3)','#simpleTitle20=fill','#inpCreateJpName=fill','#btnMainUndo','#btnMainRedo','summary:visible:has-text("Lettering")','#create-sTitleFont=select','#create-sTitleSize=key','#createStepNav button:nth-child(2)','summary:visible:has-text("Adjust artwork")','#btnChooseStarter','esc']
    yield 'details',['#createStepNav button:nth-child(3)','#inpCreateSeriesName=fill','#chkCreateQr','#selCreateQrStyle=select','#previewBack62','#createStepNav button:nth-child(4)','#moreFinish62 summary']
    yield 'looks',['#next128','#prev128','#createBgPills [data-bg=holo]','#selCreateFoil=select','#selCreateBorder99=select','#btnBrowseCollections','#labClose']
    yield 'settings',[MENU,*[f'[data-{k}={v}]' for k,values in [('density','compact comfortable standard'),('text-size','small large default')] for v in values.split()],'esc']
    for lang in (['en','ja'] if w in [390,1440] else ['en']):
        yield 'themes-'+lang,['#selStudioLang=>'+lang,*[s for t in ['shiro','sumi','aizome','washi'] for s in ['?'+MENU,'[data-theme-pick='+t+']','esc']]]
    yield 'production-panels',[PROD,*['summary:visible:has-text("'+t+'")' for t in ['Print Guide','Sheet & Cost']]]
    for btn in ['#btnProdBoxStudio','#btnOpenCalibrate11',button('Preflight')]:
        yield 'prod-'+('preflight' if btn[0]!='#' else btn[1:]),[PROD,btn,'esc']
    for btn in ['btnBrowseCollections','btnAutosaveStatus','btnOpenFavourites','btnOpenRecent']:
        yield 'open-'+btn,([ST] if w==390 and btn=='btnAutosaveStatus' else [])+['#'+btn,'esc']
    yield 'character-tabs',[*tool('Builder'),*[button(t) for t in ['Body','Eyes','Nose','Gear & FX','Move & Size','Part Colour','Encyclopaedia','Library']],'#btnCharSaveActive86','#selCharSort86=select']
    yield 'borders-detail',[*tool('Borders'),'.sb-inspect-btn4235:visible','#specNext4235','#specCancel4235','.materialExtras summary','#btnOpenSashikoStudio37','esc']
    yield 'patterns',[*tool('Surfaces'),'summary:has-text("Pattern Sample Book")','.sb-inspect-btn4235:visible','#specCancel4235','#btnOpenSashikoFromSurfaces37','esc']
    yield 'historical',[HEADER,'#btnHeaderHistPackaging42','esc']
    yield 'ofuda-catalogue',[OFUDA,'#osText=fill','#osStamp=fill','#ofudaCatalogue','esc']
    yield 'collector',[VIEW,'#btnCollectorDisplay42','esc']
    yield 'view-options',[ST,*[s for t in [*(['btnToggleRulers','btnCmykProof'] if w>390 else []),'btnToggleHandles','btnToggleSnapGuides','btnLockArtwork','btnFocusStage'] for s in ['?'+VIEW,'#'+t]],'esc']


    yield 'batch-import',[ST,*([MENU] if w==390 else []),'#btnSeriesMenu','#btnBatchImport','esc']
    yield 'field-guide',['#lblStickerModeBtn','#btnModeStickerBack','#btnEditUraCopy','#btnFieldGuide43','#batchGuide49','#backSeries49','esc']
    yield 'project-views',[MENU,'#btnProjects','#btnProjectsListView','#btnProjScopeFav72','#btnProjScopeRecent72','#btnProjScopeAll72','#btnProjectsGalleryView','#btnOpenProjectSnapshots','esc']
    yield 'seal-grid',['#lblStickerModeBtn','#btnStickerCompare','#btnStickerGrid','#btnStickerSingle',*(['#btnExpandStage','esc'] if w==390 else [])]
    yield 'studio-tools',[ST,'#btnStudioAdv91','#inpStudioFilter88=fill','#btnStudioCollapseAll88','#btnStudioExpandAll88','#btnEditPins','esc']
    yield 'art-editor',[ST,'[data-stab=colors]','#btnOpenArtEditor','esc']
    yield 'foil-adjust',['.create-quick-look .seal-adjust summary','@.create-quick-look']
    for name,ctrl in [('Foil','btnFoilEditor48'),('Colourways','btnJpColourStudio74'),('Colourways','btnVinylSim47'),('Lettering','btnOpenTypoStudio75'),('Borders','btnOpenPatternEncyclopaedia40'),('Releases','btnOpenCoordSuite50'),('Print check','btnPrintCheckEdu41'),('Foil','custom21')]:
        yield 'nested-'+ctrl,[*tool(name),*(['.materialExtras summary'] if name in ('Foil','Borders') else ['#colourOptions summary'] if name=='Colourways' else []),'#'+ctrl,'@#pressLab,dialog[open]','esc']
    for t in ['Seal exports','Card exports','Ofuda & Header']:
        yield 'output-'+t.split()[0],[PROD,button(t)]
    for k,ts in [('s','border text colors export'),('c','style front back header cexport')]:
        for t in ts.split():
            yield 'fields-'+t,[ST,'#btnSide'+('Sticker' if k=='s' else 'Card'),f'[data-{k}tab={t}]','@#'+k+'tab-'+t]
    for t in 'Artwork|Bag Studio|Builder|Card fit|Collections|Colourways|Compare foils|Crests|Cuts|Foil|Hanko|History|ICC proof|Layers|Layout check|Lettering|Light table|Mockups|Print check|Print run|Rarity|Releases|Series names|Sticker album|Surfaces|Templates|Vintage print'.split('|'):
        yield 'fields-'+t.replace(' ','-'),[*tool(t),'@#pressLab']

    yield 'box-preview',[PROD,'#btnProdBoxStudio','#boxView3d99','#boxViewFlat99','#boxGuidesChk99','#boxBleedChk99','#bxPreset99=select','#bxStock99=select','#bxWindow99','#bxOfudaGuide99','#bxPattern99','#boxDoneBtn99']
    yield 'project-tabs',[MENU,'#btnProjects',*[button(s) for s in ['Branding Profiles','Portable Styles','Collection Wall','Projects']],'#inpNewProjectName=fill','#btnSaveProjectAs','esc']
    yield 'ink-filters',[ST,'#btnModeKit','[data-stab=colors]','#studioInkLibrary','#star86','#family86=select','#bright86=select','#sat86=select',*['dialog[open] '+button(s) for s in ['Classics','Favourites','Recent','Pairs','Combinations','All inks']],'#query86=fill','#cancel86']
    yield 'catalogue-views',['#btnBrowseCollections','#labCatalogue','#catNext87','#catPrev87','#catCompare87',*['dialog[open] '+button(s) for s in ['Full kit','Front','Back','Seal']],'#catClose87']
    yield 'calibration',[PROD,'#btnOpenCalibrate11','#rngCalDpi=key','#btnResetCalDpi','#btnCloseCalibrate']
    yield 'preflight-detail',[PROD,button('Preflight'),'.preflight-edu-chip41:visible','#btnClosePrintEdu41','#selPreflightFilter=select','#btnClosePreflight']
    yield 'guide-chapters',[*tool('Print check'),'#btnPrintCheckEdu41',*['.pe41-nav-btn >> nth='+str(i) for i in range(10)],'esc']
    yield 'photo-tools',[ST,'[data-stab=colors]','#btnOpenArtEditor',*['.ed-tool >> nth='+str(i) for i in [1,2,3,4,5,0]],'#edSize=key','#btnEdSoftBrush','#btnEdZoomIn','#btnEdZoomOut','#btnEdZoom100','#btnEdZoomFit','#btnEdToggleChecker','#btnEdCompareOrig','#btnCloseArtEditor']
    yield 'tour',[MENU,'#btnOpenQuickTour','#btnTourNext','#btnTourPrev','#btnTourNext','#btnTourNext','#btnTourNext','#btnTourSkip']
    yield 'guide-profile',['#lblStickerModeBtn','#btnModeStickerBack','#btnEditUraCopy','#btnFieldGuide43','#analyseGuide43','summary:visible:has-text("Ecology")','#langGuide43=select','#voiceGuide50=select','#moreGuide43','#guideMode46=select','#powerGuide58=select','#guideReroll47','#cancelGuide43']
    yield 'historical-faces',[OFUDA,'#btnOfudaHistPackaging42',*['dialog[open] '+button(s) for s in ['Seal Front','Seal Back','Backing Card','Header Card','Ofuda']],'#chkHistPkgBefore42','#btnHistPkgCancel42']
    yield 'sashiko-controls',[*tool('Surfaces'),'#btnOpenSashikoFromSurfaces37','@#pressLab','#btnSashBack37']
    yield 'proof-before',[*tool('Collections'),'#btnProofBefore','#btnProofAfter','#selCollectionCompare=select']
    yield 'seal-conditional',[ST,'[data-stab=text]','#sKanjiText=fill','#sKanjiFont=select','#sKanjiThick=key','#boxKanji summary']
    yield 'card-conditional',[ST,'#btnSideCard','[data-ctab=front]','#cHeadEmblem=select','[data-ctab=back]','#cBackLore=fill','[data-ctab=header]','#hcAgeNote=fill','#hcCautionBody=fill']
    yield 'print-options',[EXPORT,'#btnOpenExportWizard','[data-wiz-dest=gang]','#wizNext94','#wizBleedChk94','#wizDuplexChk94','#wizPrev94','#wizClose94']
    yield 'ofuda-guides',[OFUDA,'#ofudaShowGuides','#ofudaShowBleed','#btnShuffleOfudaStudio','#ofudaViewOnDeskBtn','.specimen-mount:visible=right','esc']
    yield 'phone-return' if w<=768 else 'desk-return',[ST,'#btnSideSticker','[data-stab=colors]',nav(6)[4],'[data-stab=border]',nav(6)[0]]


    yield 'font-change',[ST,'#btnSideCard','[data-ctab=header]','#hcFont42=select','[data-ctab=style]','[data-ctab=header]']

    yield 'kit-previews',[ST,'#btnSideCard','[data-ctab=header]','#btnHcViewFlat','#btnHcViewFront','#btnHcViewBack','#btnHcView3d']
    yield 'batch-sample',[ST,*([MENU] if w==390 else []),'#btnSeriesMenu','#btnBatchImport','#btnBatchSample','#chkBatchReplace','#btnCloseBatchModal']
    yield 'character-upload',[*tool('Character library'),'fixture #upload84 input']
    yield 'fixture-mockup',[*tool('Mockups'),'fixture #photo20']
    yield 'fixture-foil',[*tool('Foil'),'.materialExtras summary','#custom21','fixture #tileFile21']
    yield 'fixture-bag',[*tool('Bag Studio'),'fixture #photo25','fixture #photoBack25','#btnBagFlip3d']
    yield 'header-brand',[HEADER,'#btnBagMockup42','#btnFlipBag42','#btnBagStudioJump42']
    yield 'styles',[ST,'#btnLayoutBand','#btnLayoutRails','[data-stab=colors]','#btnFlipHeadX','#btnResetHeadPos','#btnAutoWhiteOutline','#btnSampleHeadColors','#btnOpenJpColourStudio74','#btnExtractActiveArt74','#btnBackCol74']
    yield 'layer-tools',[*tool('Layers'),'#add21','#btnLayerUndo82','#btnLayerRedo82','#add34','#fullscreen21','esc']
    yield 'lab-favourites',[*tool('Foil'),'#btnLabFavTool76','.sb-inspect-btn4235:visible','#specFav4235','#specCompare4235','#specClose4235','.materialExtras summary','#labGlare=key','#labReset76','#labCancel76']
    yield 'builder-variants',[*tool('Builder'),'#btnCcChibiToggle95','#mutate20','#ccUndo56','#ccRedo56','#ccOutput summary','#ccBatch4Btn56']
    yield 'quick-start',['#btnShuffleStyle','#btnMainUndo','#createStepNav button:nth-child(2)','#btnCreateAutoFit','#btnCreateAutoMatch','#btnCreateCharacterCreator']
    yield 'stage-hover',['#lblStickerModeBtn','~.specimen-mount:visible','~#btnZoomIn','~#btnHeaderExport','~[data-workspace=Lab]']
    yield 'projects-saved',[MENU,'#btnProjects','#inpNewProjectName=fill','#btnSaveProjectAs','#btnCloseProjects',MENU,'#btnProjects','#inpProjectFilter=fill','#btnCloseProjects']
    yield 'series-dup',[ST,*([MENU] if w==390 else []),'#btnSeriesMenu','#btnDupCard','#lblStickerModeBtn','#btnStickerCompare','#btnStickerGrid','#btnStickerSingle']


    yield 'focus-tools',[ST,'?'+VIEW,'#btnFocusStage','#btnPresentActual71','#btnPresentFit71','#btnPresentShowcase79','#btnPresAutoTilt79','#selPresBackdrop79=select','#selPresExportFmt79=select','#btnPresClose79','esc']
    yield 'character-index',[*tool('Character library'),button('Encyclopaedia'),'@#pressLab']
    yield 'type-edit',['#lblStickerModeBtn','.specimen-mount:visible=right','#stageContextMenu button:visible','#simpleTitle20=fill','esc']
    yield 'finder',[*tool('Search'),'#inpFinderQuery=fill','esc']
    yield 'source-library',[MENU,'#btnMenuAssetLib89','#btnAssetFavOnly89','#btnAssetFavOnly89','[data-atab89=borders]','#assetLibGrid89 button[data-aval89="seigaiha"]','esc']
    yield 'bag-finishes',[HEADER,'#btnBagMockup42',*['#studio42 '+button(s) for s in ['Frosted','Tinted','Clear']],'#done42']
    yield 'history-version',[*tool('History'),'#versionName89=fill','#snap21','esc']
    yield 'print-quantities',[*tool('Print run'),'#btnRunRarityMix83','#btnRunFillSpares83',button('25×'),'#runNextSheet83','#runPrevSheet83']
    yield 'template-save',[*tool('Templates'),'#templateSave summary','#tplName58=fill','#btnSaveTpl58','#tplSearch58=fill']


    context='.specimen-mount:visible=right'
    yield 'menu-card-back',['#btnModeCardFront','#btnModeCardBack',context,'#stageContextMenu button:visible']
    yield 'menu-liner',['#lblStickerModeBtn','#btnModeStickerBack',context,'#stageContextMenu button:text-is("Cycle liner stock")',context,'#stageContextMenu button:visible','esc']
    yield 'menu-header',[ST,'#btnSideCard','[data-ctab=header]','#btnHcViewFlat',context,'esc']
    yield 'menu-kit',['#btnModeKit',context,'esc']
    yield 'quick-canvas',['#lblStickerModeBtn','canvas-title','esc']
    yield 'plate-controls',[ST,'#btnSideCard','#btnCardScopeIndependent','#btnCardScopeShared','#btnSideSticker','[data-stab=colors]','#btnAddHeadSlot']
