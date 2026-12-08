import ProjectList from '../components/ProjectList/ProjectList'

function Projects() {
  return (
    <div className="page">
      <header className="page-head">
        <h1 className="title">Projects</h1>
        <p className="lede">
          Three applications I’ve built or helped build. Each case study covers the problem, my part,
          the decisions behind it and how it was tested.
        </p>
      </header>
      <ProjectList headingLevel={2} />
    </div>
  )
}

export default Projects
