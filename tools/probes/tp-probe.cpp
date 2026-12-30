/*! Derived from zeldaret/tp (CC0-1.0): names the fields the pack reads, for the compiler to place */
/* Compiled, never run: tp-probe.mjs reads the constants back out of the assembly. Each name is the
 * row it becomes in plugin/twilight-princess/gamecube/fixtures/layout-GZ2E01.txt, `__` for a dot. */
#include "d/d_com_inf_game.h"
#include "d/d_stage.h"
#include "f_op/f_op_actor.h"
#include "f_pc/f_pc_name.h"
#define OFF(name, type, field) extern "C" const unsigned long off_##name = __builtin_offsetof(type, field);
#define SIZE(type) extern "C" const unsigned long size_##type = sizeof(type);
SIZE(dComIfG_inf_c)
SIZE(dSv_save_c)
SIZE(dSv_memory_c)
SIZE(dSv_memory2_c)
SIZE(dSv_event_c)
SIZE(fopAc_ac_c)
SIZE(dStage_startStage_c)
typedef dComIfG_inf_c Game;
OFF(save, Game, info.mSavedata)
OFF(stageBits, Game, info.mMemory)
OFF(saveTable, Game, info.mDan.mStageNo)
OFF(startStage, Game, play.mStartStage)
OFF(player, Game, play.mPlayerInfo[0].mpPlayer)
OFF(startStage__name, dStage_startStage_c, mName)
OFF(startStage__layer, dStage_startStage_c, mLayer)
OFF(actor__name, fopAc_ac_c, base.base.name)
OFF(actor__pos, fopAc_ac_c, current.pos)
OFF(actor__room, fopAc_ac_c, current.roomNo)
OFF(actor__shapeAngleY, fopAc_ac_c, shape_angle.y)
typedef dSv_save_c Save;
OFF(save__maxLife, Save, mPlayer.mPlayerStatusA.mMaxLife)
OFF(save__life, Save, mPlayer.mPlayerStatusA.mLife)
OFF(save__rupee, Save, mPlayer.mPlayerStatusA.mRupee)
OFF(save__maxOil, Save, mPlayer.mPlayerStatusA.mMaxOil)
OFF(save__oil, Save, mPlayer.mPlayerStatusA.mOil)
OFF(save__clothes, Save, mPlayer.mPlayerStatusA.mSelectEquip)
OFF(save__wallet, Save, mPlayer.mPlayerStatusA.mWalletSize)
OFF(save__slots, Save, mPlayer.mItem.mItems)
OFF(save__gotItems, Save, mPlayer.mGetItem.mItemFlags)
OFF(save__arrows, Save, mPlayer.mItemRecord.mArrowNum)
OFF(save__bombs, Save, mPlayer.mItemRecord.mBombNum)
OFF(save__seeds, Save, mPlayer.mItemRecord.mPachinkoNum)
OFF(save__arrowsMax, Save, mPlayer.mItemMax.mItemMax)
OFF(save__fusedShadows, Save, mPlayer.mCollect.mCrystal)
OFF(save__mirrorShards, Save, mPlayer.mCollect.mMirror)
OFF(save__poeSouls, Save, mPlayer.mCollect.mPohNum)
OFF(save__letters, Save, mPlayer.mLetterInfo.mLetterGetFlags)
OFF(save__fish, Save, mPlayer.mFishingInfo.mFishCount)
OFF(save__stageBits, Save, mSave)
OFF(save__visited, Save, mSave2)
OFF(save__events, Save, mEvent)
OFF(memBit__tbox, dSv_memBit_c, mTbox)
OFF(memBit__switches, dSv_memBit_c, mSwitch)
OFF(memBit__keys, dSv_memBit_c, mKeyNum)
OFF(memBit__dungeonItems, dSv_memBit_c, mDungeonItem)
extern "C" const unsigned long const_ALINK = fpcNm_ALINK_e;
