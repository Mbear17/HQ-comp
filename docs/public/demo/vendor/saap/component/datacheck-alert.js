const DatacheckAlert = {
    template: `
    <div v-if="msg" style="padding: 10px 14px; margin-bottom: 10px; border: 1px solid #f7a900; background-color: rgba(247, 169, 0, 0.15); border-radius: 4px; color: #333333; font-size: 14px;">
        <div style="display: flex; align-items: flex-start;">
            <i class="i_datacheck" style="align-self: center;"></i>
            <div style="flex: 1;">
                <div style="font-weight: bold; margin-bottom: 4px;">数据检测</div>
                <span v-html="msg"></span>
                <slot></slot>
            </div>
        </div>
    </div>
    `,
    props: {
        msg: {
            type: String,
            default: ''
        }
    }
}
