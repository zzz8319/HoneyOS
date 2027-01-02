import styles from './LegalSheet.module.css'

export type LegalDoc = 'terms' | 'privacy'

const DOCS: Record<LegalDoc, { title: string; sections: Array<[string, string]> }> = {
  terms: {
    title: '利用規約',
    sections: [
      ['このアプリについて', 'HoneyOS は、養蜂の内検や作業を記録するためのアプリです。利用するには、この規約に同意してください。'],
      ['アカウント', 'メールアドレスとパスワードは、ご自身で管理してください。アカウントは設定画面から削除できます。'],
      ['記録と表示の扱い', '強さスコア、推定蜂数、内検に適した天気の表示は目安です。蜂群の管理や病気の判断は、ご自身の確認と専門家の助言に基づいて行ってください。'],
      ['禁止事項', '法令に反する利用、他人のアカウントの利用、サービスの運営を妨げる行為を禁止します。'],
      ['免責', 'サービスは現状のまま提供します。不具合、中断、データの消失によって生じた損害について、法令で認められる範囲で責任を負いません。大切な記録は別にも保管してください。'],
      ['変更', 'サービスと規約は、必要に応じて変更することがあります。'],
    ],
  },
  privacy: {
    title: 'プライバシーポリシー',
    sections: [
      ['保存する情報', 'メールアドレス、プロフィール、養蜂場の名前と位置、蜂群、内検と作業の記録を保存します。記録の保存には Supabase を利用します。'],
      ['利用の目的', 'ログインと、記録の保存・表示のためだけに利用します。'],
      ['外部サービスへの送信', '天気の表示のため、養蜂場のおおよその位置（約1km単位）を Open-Meteo に送ります。地図と住所検索では OpenStreetMap（Nominatim）に、表示範囲や検索語を送ります。経路案内を開くと Google マップに位置を渡します。'],
      ['端末内の保存', 'ログイン状態や入力中の下書きを、お使いの端末に保存します。'],
      ['削除', '設定画面でアカウントを削除すると、保存した記録も削除されます。'],
    ],
  },
}

export function LegalSheet({ doc, onClose }: { doc: LegalDoc; onClose: () => void }) {
  const { title, sections } = DOCS[doc]
  return (
    <div className={styles.overlay}>
      <div className={styles.sheet} role="dialog" aria-modal="true" aria-label={title}>
        <div className={styles.head}>
          <h2 className={styles.title}>{title}</h2>
          <button type="button" className={styles.close} onClick={onClose}>閉じる</button>
        </div>
        <div className={styles.body}>
          {sections.map(([heading, text]) => (
            <section key={heading}>
              <h3 className={styles.heading}>{heading}</h3>
              <p className={styles.text}>{text}</p>
            </section>
          ))}
          <p className={styles.text}>制定日: 2027年1月2日（お問い合わせ窓口は準備中です）</p>
        </div>
      </div>
    </div>
  )
}
