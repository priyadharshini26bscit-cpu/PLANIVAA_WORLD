import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  CELEBRATION_IDEAS,
  FESTIVAL_QUIZ_QUESTIONS,
  TRADITIONAL_GAMES,
  CelebrationIdea,
  TraditionalGame,
} from '../activitiesData';
import { usePlaniva } from '../store';
import { FESTIVAL_CATEGORY_META } from '../theme';
import { addDaysToISO } from '../utils';
import { ModalSheet } from './ModalSheet';
import { ProgressBar } from './ProgressBar';

interface ActivitiesHubModalProps {
  visible: boolean;
  onNotify?: (message: string) => void;
  onClose: () => void;
}

type HubTab = 'games' | 'quiz' | 'ideas';

export const ActivitiesHubModal: React.FC<ActivitiesHubModalProps> = ({
  visible,
  onNotify,
  onClose,
}) => {
  const { state, colors, activeFestival, addEvent, addTask } = usePlaniva();
  const accent = activeFestival.accentColor || colors.primary;

  const [tab, setTab] = useState<HubTab>('games');

  // Interactive Quiz state
  const [qIndex, setQIndex] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  const currentQuestion = FESTIVAL_QUIZ_QUESTIONS[qIndex];

  const handleAddGameToSchedule = (game: TraditionalGame) => {
    addEvent({
      title: game.title,
      day: 'Day 1',
      time: '03:00 PM',
      venue: activeFestival.campus || 'Central Lawn',
      category: game.eventCategory,
      notes: `${game.players} • ${game.duration}. ${game.howToPlay}`,
      saved: true,
    });
    onNotify?.(`Added "${game.title}" to schedule`);
  };

  const handleAddIdeaAsTask = (idea: CelebrationIdea) => {
    addTask({
      title: idea.title,
      description: `${idea.theme} (${idea.budgetTier}): ${idea.description}`,
      assignee: 'Team',
      dueDate: addDaysToISO(7),
      dueLabel: 'In 7 days',
      priority: 'Medium',
      done: false,
    });
    onNotify?.(`Added "${idea.title}" to tasks`);
  };

  const handleAnswer = (optIdx: number) => {
    if (selectedOpt !== null) return;
    setSelectedOpt(optIdx);
    if (optIdx === currentQuestion.correctIndex) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNextQuestion = () => {
    if (qIndex + 1 >= FESTIVAL_QUIZ_QUESTIONS.length) {
      setQuizFinished(true);
    } else {
      setQIndex((prev) => prev + 1);
      setSelectedOpt(null);
    }
  };

  const handleRestartQuiz = () => {
    setQIndex(0);
    setSelectedOpt(null);
    setScore(0);
    setQuizFinished(false);
  };

  const quizPct = Math.round(
    (score / FESTIVAL_QUIZ_QUESTIONS.length) * 100
  );

  return (
    <ModalSheet
      visible={visible}
      title="Games, Quiz & Ideas"
      subtitle="Traditional games, trivia quiz & festival celebration ideas"
      onClose={onClose}
    >
      {/* Segmented Hub Tabs */}
      <View
        style={[
          styles.segmented,
          { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
        ]}
      >
        {(
          [
            { key: 'games', label: 'Games', icon: 'game-controller-outline' },
            { key: 'quiz', label: 'Quiz', icon: 'help-circle-outline' },
            { key: 'ideas', label: 'Ideas', icon: 'bulb-outline' },
          ] as const
        ).map((item) => {
          const active = tab === item.key;
          return (
            <TouchableOpacity
              key={item.key}
              activeOpacity={0.85}
              onPress={() => setTab(item.key)}
              style={[
                styles.segTab,
                active && { backgroundColor: colors.surface },
              ]}
            >
              <Ionicons
                name={item.icon}
                size={14}
                color={active ? accent : colors.textSoft}
              />
              <Text
                style={[
                  styles.segText,
                  {
                    color: active ? colors.text : colors.textSoft,
                    fontWeight: active ? '800' : '600',
                  },
                ]}
              >
                {item.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* TAB 1: TRADITIONAL GAMES & ACTIVITIES */}
      {tab === 'games' && (
        <View style={styles.list}>
          <Text style={[styles.hintText, { color: colors.textMuted }]}>
            Tap <Text style={{ fontWeight: '800' }}>+ Schedule</Text> to add any
            game directly to {activeFestival.name}.
          </Text>
          {TRADITIONAL_GAMES.map((game) => {
            const cMeta = FESTIVAL_CATEGORY_META[game.category];
            const cBg =
              state.themeMode === 'dark' ? cMeta.bgDark : cMeta.bgLight;
            return (
              <View
                key={game.id}
                style={[
                  styles.card,
                  {
                    backgroundColor: colors.surfaceAlt,
                    borderColor: colors.border,
                  },
                ]}
              >
                <View style={styles.cardTop}>
                  <View style={[styles.tagPill, { backgroundColor: cBg }]}>
                    <Text style={[styles.tagText, { color: cMeta.color }]}>
                      {game.category}
                    </Text>
                  </View>
                  <TouchableOpacity
                    activeOpacity={0.82}
                    onPress={() => handleAddGameToSchedule(game)}
                    style={[styles.addChip, { backgroundColor: accent }]}
                  >
                    <Ionicons name="add" size={13} color="#FFFFFF" />
                    <Text style={styles.addChipText}>Schedule</Text>
                  </TouchableOpacity>
                </View>

                <Text style={[styles.cardTitle, { color: colors.text }]}>
                  {game.title}
                </Text>
                <Text style={[styles.cardBody, { color: colors.textMuted }]}>
                  {game.summary}
                </Text>

                <View style={styles.metaRow}>
                  <Ionicons
                    name="people-outline"
                    size={12}
                    color={colors.textSoft}
                  />
                  <Text style={[styles.metaText, { color: colors.textSoft }]}>
                    {game.players}
                  </Text>
                  <Text style={{ color: colors.border }}>•</Text>
                  <Ionicons
                    name="time-outline"
                    size={12}
                    color={colors.textSoft}
                  />
                  <Text style={[styles.metaText, { color: colors.textSoft }]}>
                    {game.duration}
                  </Text>
                  <Text style={{ color: colors.border }}>•</Text>
                  <Text style={[styles.metaText, { color: cMeta.color }]}>
                    {game.difficulty}
                  </Text>
                </View>

                <Text style={[styles.howText, { color: colors.textSoft }]}>
                  How to play: {game.howToPlay}
                </Text>
              </View>
            );
          })}
        </View>
      )}

      {/* TAB 2: INTERACTIVE FESTIVAL QUIZ */}
      {tab === 'quiz' && (
        <View style={styles.quizWrap}>
          {quizFinished ? (
            <View
              style={[
                styles.quizResultCard,
                {
                  backgroundColor: colors.surfaceAlt,
                  borderColor: colors.border,
                },
              ]}
            >
              <View
                style={[
                  styles.trophyCircle,
                  { backgroundColor: `${accent}1E` },
                ]}
              >
                <Ionicons name="trophy" size={32} color={accent} />
              </View>
              <Text style={[styles.resultTitle, { color: colors.text }]}>
                {quizPct >= 75
                  ? 'Festival Maestro!'
                  : quizPct >= 50
                  ? 'Great Culture Buff!'
                  : 'Nice Warm-Up!'}
              </Text>
              <Text style={[styles.resultScore, { color: accent }]}>
                {score} / {FESTIVAL_QUIZ_QUESTIONS.length} ({quizPct}%)
              </Text>
              <Text style={[styles.resultSub, { color: colors.textMuted }]}>
                Share this trivia round with your student club as a fun fest
                icebreaker!
              </Text>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={handleRestartQuiz}
                style={[styles.primaryBtn, { backgroundColor: accent }]}
              >
                <Ionicons name="refresh" size={16} color="#FFFFFF" />
                <Text style={styles.primaryBtnText}>Play Again</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.list}>
              <View style={styles.quizProgressRow}>
                <Text
                  style={[styles.quizStepText, { color: colors.textMuted }]}
                >
                  Question {qIndex + 1} of {FESTIVAL_QUIZ_QUESTIONS.length}
                </Text>
                <Text style={[styles.quizScoreText, { color: accent }]}>
                  Score: {score}
                </Text>
              </View>
              <ProgressBar
                progress={(qIndex + 1) / FESTIVAL_QUIZ_QUESTIONS.length}
                trackColor={colors.surfaceAlt}
                fillColor={accent}
                height={7}
              />

              <View
                style={[
                  styles.questionCard,
                  {
                    backgroundColor: colors.surfaceAlt,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Text style={[styles.questionText, { color: colors.text }]}>
                  {currentQuestion.question}
                </Text>
              </View>

              <View style={styles.optionList}>
                {currentQuestion.options.map((opt, idx) => {
                  const answered = selectedOpt !== null;
                  const isCorrect = idx === currentQuestion.correctIndex;
                  const isChosen = idx === selectedOpt;

                  let bg = colors.surfaceAlt;
                  let border = colors.border;
                  let txtColor = colors.text;

                  if (answered) {
                    if (isCorrect) {
                      bg = colors.successSoft;
                      border = colors.success;
                      txtColor = colors.success;
                    } else if (isChosen) {
                      bg = colors.dangerSoft;
                      border = colors.danger;
                      txtColor = colors.danger;
                    }
                  }

                  return (
                    <TouchableOpacity
                      key={opt}
                      activeOpacity={answered ? 1 : 0.8}
                      onPress={() => handleAnswer(idx)}
                      style={[
                        styles.optionBtn,
                        { backgroundColor: bg, borderColor: border },
                      ]}
                    >
                      <Text style={[styles.optionText, { color: txtColor }]}>
                        {opt}
                      </Text>
                      {answered && isCorrect && (
                        <Ionicons
                          name="checkmark-circle"
                          size={18}
                          color={colors.success}
                        />
                      )}
                      {answered && isChosen && !isCorrect && (
                        <Ionicons
                          name="close-circle"
                          size={18}
                          color={colors.danger}
                        />
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>

              {selectedOpt !== null && (
                <>
                  <View
                    style={[
                      styles.factCard,
                      {
                        backgroundColor: colors.primarySoft,
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    <Ionicons
                      name="sparkles"
                      size={15}
                      color={colors.primary}
                    />
                    <Text style={[styles.factText, { color: colors.text }]}>
                      {currentQuestion.fact}
                    </Text>
                  </View>
                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={handleNextQuestion}
                    style={[styles.primaryBtn, { backgroundColor: accent }]}
                  >
                    <Text style={styles.primaryBtnText}>
                      {qIndex + 1 >= FESTIVAL_QUIZ_QUESTIONS.length
                        ? 'See My Score'
                        : 'Next Question'}
                    </Text>
                    <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
                  </TouchableOpacity>
                </>
              )}
            </View>
          )}
        </View>
      )}

      {/* TAB 3: CELEBRATION IDEAS */}
      {tab === 'ideas' && (
        <View style={styles.list}>
          <Text style={[styles.hintText, { color: colors.textMuted }]}>
            Creative, student-friendly ideas — tap{' '}
            <Text style={{ fontWeight: '800' }}>+ Task</Text> to turn any idea
            into a checklist task.
          </Text>
          {CELEBRATION_IDEAS.map((idea) => (
            <View
              key={idea.id}
              style={[
                styles.card,
                {
                  backgroundColor: colors.surfaceAlt,
                  borderColor: colors.border,
                },
              ]}
            >
              <View style={styles.cardTop}>
                <View style={styles.ideaTags}>
                  <View
                    style={[
                      styles.tagPill,
                      { backgroundColor: `${accent}1A` },
                    ]}
                  >
                    <Text style={[styles.tagText, { color: accent }]}>
                      {idea.theme}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.tagPill,
                      {
                        backgroundColor:
                          idea.budgetTier === 'Low Cost'
                            ? colors.successSoft
                            : colors.warningSoft,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.tagText,
                        {
                          color:
                            idea.budgetTier === 'Low Cost'
                              ? colors.success
                              : colors.warning,
                        },
                      ]}
                    >
                      {idea.budgetTier}
                    </Text>
                  </View>
                </View>

                <TouchableOpacity
                  activeOpacity={0.82}
                  onPress={() => handleAddIdeaAsTask(idea)}
                  style={[styles.addChip, { backgroundColor: accent }]}
                >
                  <Ionicons name="add" size={13} color="#FFFFFF" />
                  <Text style={styles.addChipText}>Task</Text>
                </TouchableOpacity>
              </View>

              <Text style={[styles.cardTitle, { color: colors.text }]}>
                {idea.title}
              </Text>
              <Text style={[styles.cardBody, { color: colors.textMuted }]}>
                {idea.description}
              </Text>
            </View>
          ))}
        </View>
      )}
    </ModalSheet>
  );
};

const styles = StyleSheet.create({
  segmented: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 14,
    padding: 4,
    gap: 4,
  },
  segTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 9,
    borderRadius: 10,
  },
  segText: {
    fontSize: 12,
  },
  hintText: {
    fontSize: 12,
    lineHeight: 17,
  },
  list: {
    gap: 10,
  },
  card: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 13,
    gap: 6,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  ideaTags: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
    flex: 1,
  },
  tagPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  tagText: {
    fontSize: 10,
    fontWeight: '800',
  },
  addChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  addChipText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  cardBody: {
    fontSize: 12,
    lineHeight: 18,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 5,
    marginTop: 2,
  },
  metaText: {
    fontSize: 11,
    fontWeight: '600',
  },
  howText: {
    fontSize: 11,
    lineHeight: 16,
    fontStyle: 'italic',
  },
  quizWrap: {
    gap: 10,
  },
  quizProgressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  quizStepText: {
    fontSize: 12,
    fontWeight: '700',
  },
  quizScoreText: {
    fontSize: 13,
    fontWeight: '800',
  },
  questionCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 15,
  },
  questionText: {
    fontSize: 16,
    fontWeight: '800',
    lineHeight: 22,
  },
  optionList: {
    gap: 8,
  },
  optionBtn: {
    borderWidth: 1.5,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  optionText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
  },
  factCard: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  factText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
  },
  quizResultCard: {
    borderWidth: 1,
    borderRadius: 20,
    padding: 22,
    alignItems: 'center',
    gap: 8,
  },
  trophyCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  resultTitle: {
    fontSize: 20,
    fontWeight: '900',
  },
  resultScore: {
    fontSize: 24,
    fontWeight: '900',
  },
  resultSub: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: 4,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingHorizontal: 22,
    paddingVertical: 13,
    borderRadius: 14,
    width: '100%',
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
});
