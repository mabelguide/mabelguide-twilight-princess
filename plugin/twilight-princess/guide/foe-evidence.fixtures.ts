/*
 * What each tip in foes.ts rests on: the decomp's file for the thing, and what in it bears the tip out. Checked by
 * guide.test.ts where the source is on this machine (TP_DECOMP). The words are ours; the patterns name the
 * source's own functions and hit types.
 */
export type Evidence = readonly [file: string, says: RegExp];

/** A spin's blow reaches all round Link, and is a strong one. */
const SPIN: Evidence = ['d_a_alink_cut.inc', /setCylAtParam\(getSwordAtType\(\), dCcG_At_Spl_UNK_1, 3, dCcD_SE_SWORD, 3,/];

export const FOE_EVIDENCE: Readonly<Record<string, readonly Evidence[]>> = {
    bokoblin: [['e_oc', /AT_TYPE_ARROW/], ['e_oc', /AT_TYPE_BOMB/]],
    keese: [['e_ba', /AT_TYPE_SLINGSHOT/], ['e_ba', /AT_TYPE_SHIELD_ATTACK/], ['e_ba', /AT_TYPE_WOLF_ATTACK/]],
    'deku-baba': [['e_hb', /AT_TYPE_BOOMERANG/]],
    rat: [['e_ms', /checkWolfBark\(\)/]],
    bulblin: [['e_rd', /AT_TYPE_ARROW/]],
    'shadow-beast': [['e_s1', /s_allwakeup_sub/], ['e_s1', /static void e_s1_shout/], ['e_s1', /CUT_TYPE_WOLF_LOCK/]],
    'shadow-insect': [['e_ym', /checkNowWolfEyeUp\(\)/]],
    'tile-worm': [['e_hz', /AT_TYPE_BOOMERANG/], ['e_hz', /ACTION_WIND_CHANCE/]],
    /* any hit at all, but the wind's, which has a fall of its own */
    walltula: [['e_ws', /setActionMode\(ACTION_WIND_DOWN_e\);\s*\} else \{\s*setActionMode\(ACTION_DOWN_e\);/]],
    skulltula: [['e_st', /CUT_TYPE_JUMP/]],
    /* a hit lights the fuse, and what is lit can be lifted and is then a bomb */
    bombling: [
        ['e_bi', /createEnemyBombBoomerang/],
        ['e_bi', /createEnemyBombHookshot/],
        ['e_bi', /static void e_bi_ex\([\s\S]{0,300}ignition_time = 160;/],
        ['e_bi', /e_bi_ex\(i_this\);\s*bVar2 = 1;\s*bVar3 = 1;[\s\S]{0,2500}if \(bVar3 != 0\) \{[\s\S]{0,300}checkCarryNow\(actor\)\) \{[\s\S]{0,200}createEnemyBomb\(/],
    ],
    'baba-serpent': [['e_db', /AT_TYPE_BOMB/]],
    'big-baba': [['e_gb', /FLOWER_ACTION_EATBOMB/]],
    'deku-like': [['e_df', /fpcNm_NBOMB_e\) \{[\s\S]{0,200}EAT_TYPE_BOMB/]],
    'torch-slug': [['e_hm', /S16_SUB\(health, mAtInfo\.mAttackPower\)/]],
    dodongo: [['e_dd', /field_0xe5b >= 3\) \{\s*a_this->health = 0/], ['e_dd', /field_0xa74\[i\]\.ChkTgShield\(\)/]],
    beamos: [['obj_lv6bemos2', /checkSearchPlayer\(\)[\s\S]{0,900}searchPlayerAngleY/], ['obj_lv6bemos2', /ChkAtType\(AT_TYPE_ARROW\)[^\n]*AT_TYPE_BOMB[\s\S]{0,300}initActionDead/]],
    toadpoli: [['e_tk', /AT_TYPE_HOOKSHOT\)\) \{\s*i_this->mAction = ACT_TK_FIND/]],
    tektite: [['e_tt', /AT_TYPE_ARROW/]],
    guay: [['e_ge', /AT_TYPE_ARROW/], ['e_ge', /AT_TYPE_SHIELD_ATTACK/]],
    kargarok: [
        ['arrow', /AT_TYPE_ARROW, 0x2,/],
        ['e_kr', /mAttackPower == 0\) \{\s*i_this->mCurAction = 3;[\s\S]{0,500}\} else \{[\s\S]{0,500}i_this->mCurAction = 9;/],
        ['e_kr', /static void e_kr_atack_move[\s\S]{0,1800}field_0x678 = playerActor->current\.pos;/],
    ],
    stalhound: [
        ['e_sh', /hourOfDay <= 4 \|\| hourOfDay >= 19/],
        ['e_sh', /health <= 0\) \{\s*i_this->field_0x676 = 11;[\s\S]{0,400}\} else \{\s*i_this->field_0x676 = 10;/],
        SPIN,
    ],
    /* `learn` keeps each cut it has been hit by */
    lizalfos: [['e_dn', /learn & cc_pl_cut_bit_get\(\)\) != 0[\s\S]{0,500}ACTION_GUARD;/], ['e_dn', /learn \|= i_this->at_info\.mHitBit/], ['e_dn', /CUT_TYPE_HEAD_JUMP/], ['e_dn', /AT_TYPE_HOOKSHOT/]],
    helmasaur: [['e_mm_mt', /HOOKSHOT/i]],
    chu: [['e_sm2', /static f32 size_get/]],
    'chu-worm': [['e_sm', /AT_TYPE_BOMB/], ['e_sm', /AT_TYPE_HOOKSHOT/]],
    'shell-blade': [['e_sb', /AT_TYPE_BOMB/], ['e_sb', /AT_TYPE_HOOKSHOT/]],
    bari: [['e_dk', /mCoreSphere\.ChkTgHit\(\)/]],
    skullfish: [['e_sg', /AT_TYPE_HOOKSHOT\)\) \{\s*i_this->mAction = ACT_DROP/]],
    leever: [['e_rb', /\(0x10000 \/ target_info_count\) \* i/], ['e_rb', /i_this->health = 1;/], SPIN],
    poe: [['e_po', /checkNowWolfEyeUp/], ['e_po', /AT_TYPE_WOLF_ATTACK/]],
    /* a spin's 3 is 30 here, and the Master Sword doubles it */
    stalkin: [
        ['e_bs', /i_this->health = 40;/],
        ['e_bs', /atInfo\.mPowerType = 4;/],
        ['../d_cc_uty.cpp', /checkMasterSwordEquip\(\)\) \{\s*i_AtInfo->mAttackPower \*= 2;/],
        SPIN,
    ],
    bubble: [['e_bu', /AT_TYPE_HOOKSHOT/]],
    stalfos: [['e_sf', /AT_TYPE_BOMB/]],
    'redead-knight': [['e_gi', /health = 0;/], ['e_gi', /mAttackPower <= 1/]],
    'ghoul-rat': [['e_nz', /AT_TYPE_WOLF_CUT_TURN/]],
    moldorm: [['e_sw', /ChkAtShieldHit\(\)[\s\S]{0,200}checkPlayerGuard\(\)\) \{\s*setActionMode\(ACTION_EXECUTE_CHANCE, 0\)/], ['e_sw', /AT_TYPE_HOOKSHOT/]],
    'poison-mite': [['e_bug', /CUT_TYPE_TURN_RIGHT[\s\S]{0,500}fVar1 = 200\.0f;/], ['e_bug', /getKandelaarFlamePos\(\)/]],
    'white-wolfos': [
        ['e_ww', /createWolf\(sp3C, 1\);\s*field_0x6c8\+\+;/],
        ['e_ww', /BCK_WW_APPEAR,[\s\S]{0,400}setAppearEffect\(\);/],
        ['e_ww', /setBck\(BCK_WW_JUMPATTACKA/],
        SPIN,
    ],
    'ice-keese': [['e_ba', /AT_TYPE_SLINGSHOT/]],
    freezard: [['e_fb', /checkCannon\(\)\) \{\s*field_0x68e = 3;/], ['e_fb', /AT_TYPE_IRON_BALL/]],
    'mini-freezard': [['e_fz', /AT_TYPE_IRON_BALL/]],
    /* 0x67d is set once the spear has left its hands */
    chilfos: [['e_kk', /AT_TYPE_IRON_BALL/], ['e_kk', /field_0x67d == 0\) \{\s*at_power_check\(&mAtInfo\);[\s\S]{0,1200}cc_at_check\(this, &mAtInfo\);/]],
    'young-gohma': [['e_gm', /AT_TYPE_BOOMERANG\)\) \{[\s\S]{0,300}daE_GM_c::rebound/]],
    armos: [['e_ai', /AT_TYPE_NORMAL_SWORD/]],
    dynalfos: [['e_mf', /getCutAtFlg\(\) != 0[\s\S]{0,500}mAction = 7;/], ['e_mf', /CUT_TYPE_GUARD_ATTACK/], ['e_mf', /CUT_TYPE_HEAD_JUMP/]],
    peahat: [['e_ph', /ChkAtType\(AT_TYPE_HOOKSHOT\)/]],
    ook: [['e_mk', /BCK_MK_FALL/]],
    diababa: [
        ['nbomb', /ChkAtType\(AT_TYPE_BOOMERANG\)\) \{[\s\S]{0,300}procBoomerangMoveInit\(i_hitObj\)/],
        ['b_bh', /dBomb_c::checkBombActor[\s\S]{0,300}abs\(\) < 200\.0f/],
        ['b_bq', /mHitType == 2\) \{\s*i_this->mAction = ACTION_DAMAGE;/],
        ['b_bq', /\} else if \(i_this->field_0x6de == 0 && i_this->mCcCoreSph\.ChkTgHit\(\)\)/],
    ],
    'king-bulblin': [
        ['e_wb', /onSingleBoarAvoid\(\)/],
        ['e_rd', /actor_set == ACTOR_SET_IKKI\) \{\s*boar->lap_num\+\+;/],
        ['e_rd', /actor_set == ACTOR_SET_IKKI2\) \{[\s\S]{0,300}ChkAtType\(AT_TYPE_ARROW\)[\s\S]{0,500}boar->lap_num\+\+;/],
        ['e_rd', /mHitType == 1\) \{\s*anm_init\(i_this, e_rdb_class::BCK_RB_RGUARD_F/],
        ['e_rdb', /e_rdb_attack\(i_this\);\s*sVar1 = 1;\s*sVar3 = 0;/],
        ['e_rdb', /if \(\(s8\)sVar3\) \{[\s\S]{0,2200}mAction = ACTION_DEFENCE;/],
    ],
    dangoro: [['e_gob', /checkEquipHeavyBoots/i]],
    fyrus: [['e_fm', /setFmChainPos/], ['e_fm', /checkEquipHeavyBoots/i]],
    'deku-toad': [
        ['e_ot', /setActionMode\(ACT_BORN, 0\)/],
        ['e_dt', /current\.pos\.x = player_pos\.x \+ player_offset\.x;[\s\S]{0,2200}onPressedDamage\(/],
        ['e_dt', /case 7:\s*if \(mpMorf->isStop\(\)\) \{\s*setActionMode\(ACT_DOWN, 0\)/],
        ['e_dt', /else if \(!mLinkPressed\) \{\s*mTongueCcSph\[0\]\.OnTgSetBit\(\)/],
    ],
    morpheel: [['b_ob', /AT_TYPE_HOOKSHOT/], ['b_ob', /CUT_TYPE_FINISH_STAB/]],
    'death-sword': [['e_vt', /mRopesEnabled/], ['e_vt', /checkNowWolfEyeUp/]],
    stallord: [['b_ds', /AT_TYPE_SPINNER/]],
    darkhammer: [['e_th', /mCcSph\[i\]\.ChkTgShield\(\)/]],
    blizzeta: [['b_yo', /AT_TYPE_IRON_BALL/]],
    darknut: [['b_tn', /AT_TYPE_SHIELD_ATTACK/]],
    armogohma: [['b_gm', /AT_TYPE_CSTATUE_BOSS_SWING/]],
    aeralfos: [['b_gg', /AT_TYPE_HOOKSHOT/]],
    argorok: [['b_dr', /mWeekCc\.GetTgHitObj\(\)->ChkAtType\(AT_TYPE_HOOKSHOT\)/]],
    'phantom-zant': [['e_pz', /AT_TYPE_ARROW/]],
    'zants-hand': [['e_zh', /prm_chk_type_lightball/]],
    zant: [['b_zant', /case PHASE_MK:/], ['b_zant', /checkMasterSwordEquip\(\)/]],
    'possessed-zelda': [['e_hzelda', /checkMasterSwordEquip\(\)/]],
    beast: [['b_mgn', /AT_TYPE_WOLF_ATTACK/]],
    ganondorf: [['b_gnd', /checkMasterSwordEquip\(\)/]],
};
