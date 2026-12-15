import Board from '../../board/Board'
import type { LessonStep } from '../../../content/schema'
import Layout from './Layout'
import Explain from './ExplainStep'
import Demo from './DemoStep'
import Guess from './GuessStep'
import Quiz from './QuizStep'
import Play from './PlayStep'

/** Muestra un paso de la lección según su tipo. */
export default function StepView({
  step,
  onDone,
  onResult,
  footer,
}: {
  step: LessonStep
  onDone: () => void
  /** Un ejercicio (quiz, guess o play) resuelto: true si fue a la primera. */
  onResult: (firstTry: boolean) => void
  footer: React.ReactNode
}) {
  switch (step.type) {
    case 'explain':
      return (
        <Layout
          board={<Board fen={step.fen} orientation={step.orientation} arrows={step.arrows} highlights={step.highlights} />}
        >
          <Explain text={step.text} onDone={onDone} footer={footer} />
        </Layout>
      )
    case 'demo':
      return <Demo step={step} onDone={onDone} footer={footer} />
    case 'guess':
      return <Guess step={step} onDone={onDone} onResult={onResult} footer={footer} />
    case 'quiz':
      return <Quiz step={step} onDone={onDone} onResult={onResult} footer={footer} />
    case 'play':
      return <Play step={step} onDone={onDone} onResult={onResult} footer={footer} />
  }
}
